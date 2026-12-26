import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { cache } from "react";

import type { Prisma } from "@/generated/prisma/client";
import { writerMessages } from "@/content/writer";
import { slugify } from "@/lib/slug";
import { countWords } from "@/lib/words";
import { lastLines } from "@/lib/writer/last-lines";
import type { Completion, WriterWork } from "@/lib/writer/types";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { nextPublicId } from "@/server/account/public-id";
import { db, type Transaction } from "@/server/db";

import { saveCompletion } from "./completion";
import { refuseMinor } from "./minor";

const hashOf = (value: string) => createHash("sha256").update(value).digest("hex");

/** Eseri işlem bitene kadar kilitler; aynı kitabı iki pencere birden değiştiremez. */
export async function lockWork(transaction: Transaction, authorId: string, workId: string) {
  await transaction.$queryRaw`SELECT id FROM Work WHERE id = ${workId} FOR UPDATE`;
  const work = await transaction.work.findFirst({ where: { id: workId, authorId } });
  if (!work) throw new AccountError(writerMessages.workNotFound);
  return work;
}

/** Yayınlanan kitapların sayfa sayısı, son yayın kaydından. Kayıtta kitabın tamamı durduğu için yalnız sayı istenir. */
async function getPageCounts(authorId: string) {
  const records = await db().$queryRaw<{ workId: string; pages: string | null }[]>`
    SELECT entityId AS workId, JSON_VALUE(metadata, '$.bookPublication.totalPages') AS pages
    FROM AuditLog
    WHERE action = 'work_published' AND entityType = 'Work' AND actorId = ${authorId}
    ORDER BY createdAt ASC
  `;
  return new Map(records.flatMap(({ workId, pages }) => (pages ? [[workId, Number(pages)] as const] : [])));
}

/** Yazarın bütün eserleri, son dokunulan başta. Arşivdekiler de gelir; ayıklamak sayfanın işidir. */
export const getWriterWorks = cache(async (authorId: string): Promise<WriterWork[]> => {
  const works = await db().work.findMany({
    where: { authorId },
    orderBy: { updatedAt: "desc" },
    include: {
      chapters: {
        where: { status: { not: "archived" } },
        orderBy: { updatedAt: "desc" },
        select: { title: true, content: true, updatedAt: true },
      },
    },
  });
  const pages = await getPageCounts(authorId);

  return works.map(({ chapters, ...work }) => ({
    id: work.id,
    slug: work.slug,
    title: work.title,
    genre: work.genre,
    rating: work.contentRating,
    status: work.status,
    isHidden: work.status === "published" && !work.isActive,
    review: work.editorReviewStatus,
    coverUrl: work.coverUrl,
    chapterCount: chapters.length,
    pageCount: pages.get(work.id) ?? null,
    // Okurun gördüğü sayıyla aynı: künye, ithaf gibi sayfalar değil, bölümler.
    words: chapters.reduce((total, { content }) => total + countWords(content), 0),
    latestChapter: chapters.at(0)?.title ?? null,
    lastLines: lastLines(chapters.at(0)?.content ?? ""),
    createdAt: work.createdAt.toISOString(),
    updatedAt: work.updatedAt.toISOString(),
  }));
});

export const isActive = ({ status }: WriterWork) => status !== "archived";

type NewWork = Pick<
  Prisma.WorkUncheckedCreateInput,
  "title" | "genre" | "description" | "contentRating" | "contentWarnings" | "contentRatingConfirmedAt"
>;

/** Eseri, sahiplik kanıtını ve ilk boş bölümünü birlikte açar. */
export async function createWork(authorId: string, input: NewWork): Promise<string> {
  return db().$transaction(async (transaction) => {
    const { title, genre, description, contentRating, contentWarnings } = input;
    const language = "tr";
    const contentHash = hashOf(JSON.stringify({ description, genre, language, contentRating, contentWarnings, title }));
    const stampCode = `ILKOKU-${new Date().getFullYear()}-${randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
    const publicId = await nextPublicId(transaction, "work");

    const work = await transaction.work.create({
      data: {
        ...input,
        authorId,
        publicId,
        language,
        slug: `${slugify(title).slice(0, 120) || "yeni-eser"}-${randomUUID().slice(0, 8)}`,
      },
    });
    await transaction.workVersion.create({
      data: { workId: work.id, versionNumber: 1, title, description, contentHash },
    });
    const stamp = await transaction.ownershipStamp.create({ data: { workId: work.id, authorId, contentHash, stampCode } });
    await transaction.chapter.create({ data: { workId: work.id, authorId, title: "Bölüm 1", content: "", position: 1 } });

    await audit(transaction, {
      action: "work_created",
      userId: authorId,
      entity: { type: "Work", id: work.id },
      details: { publicId, contentRating, title },
    });
    await audit(transaction, {
      action: "ownership_stamp_created",
      userId: authorId,
      entity: { type: "OwnershipStamp", id: stamp.id },
      details: { stampCode, workId: work.id, workPublicId: publicId },
    });
    return work.id;
  });
}

/** 18 yaşından küçük yazarın yayındaki eseri 18+ yapılamaz, 18+ eseri yeniden okura açılamaz. */
async function checkAdultRating(authorId: string, workId: string, data: Prisma.WorkUncheckedUpdateManyInput) {
  const work = await db().work.findFirst({
    where: { id: workId, authorId, status: "published" },
    select: { contentRating: true, isActive: true },
  });
  if (!work) return;
  if (data.isActive === true && !work.isActive && work.contentRating === "adult_18") await refuseMinor(authorId, "publish");
  if (data.contentRating === "adult_18" && work.contentRating !== "adult_18") await refuseMinor(authorId, "rating");
}

/** Yazarın kendi eserindeki alanları değiştirir; başkasının eserinde hiçbir şey yapmaz. */
export async function updateWork(authorId: string, workId: string, data: Prisma.WorkUncheckedUpdateManyInput) {
  if (data.contentRating === "adult_18" || data.isActive === true) await checkAdultRating(authorId, workId, data);
  const { count } = await db().work.updateMany({ where: { id: workId, authorId }, data });
  if (count === 0) throw new AccountError(writerMessages.workNotFound);
}

/** Eser düzenleme formu: eserin bilgileri ve yazarın okura söylediği yazım durumu. */
export const updateDetails = (
  authorId: string,
  workId: string,
  data: Prisma.WorkUncheckedUpdateInput,
  completion: Completion | null,
) =>
  db().$transaction(async (transaction) => {
    await lockWork(transaction, authorId, workId);
    await transaction.work.update({ where: { id: workId }, data });
    await saveCompletion(transaction, authorId, workId, completion);
  });

/** Eser düzenleme sayfasının eseri; adresteki ada göre, yalnız yazarına. */
export const findWorkBySlug = (authorId: string, slug: string) => db().work.findFirst({ where: { authorId, slug } });
