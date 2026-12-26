import "server-only";

import { createHash } from "node:crypto";

import { writerMessages } from "@/content/writer";
import { Prisma } from "@/generated/prisma/client";
import { fitsContent, layoutPrefix, type Layout } from "@/lib/reading/layout";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";

import { readItems } from "./book";
import { refuseMinor } from "./minor";
import { lockWork } from "./works";

/** Yazarın önizlemede gördüğü sayfa: hangi metin için ölçüldüğü `updatedAt` ile bilinir. */
export type MeasuredItem = { id: string; updatedAt: string; layout: Layout };

export type Publication = {
  workId: string;
  isFirst: boolean;
  /** Bu yayınla birlikte okura ilk kez açılan son bölüm. */
  newChapter: { title: string; position: number } | null;
};

/** Eserin kilitli bölümleri satın almayla mı açılıyor? */
export const isPaidWork = async (workId: string) =>
  (await db().workSaleConfiguration.findUnique({ where: { workId }, select: { saleModel: true } }))?.saleModel === "paid";

/**
 * Bölüm numaraları kitabın sırasını izler; okurun "1. Bölüm" diye gördüğü, kitapta ilk gelendir.
 * Çöp kutusundakiler de numara tutar, onlar sona geçer. Numara eserde tek olduğu için önce eksiye çekilir.
 */
async function numberChapters(transaction: Transaction, workId: string, ids: string[]) {
  const others = await transaction.chapter.findMany({
    where: { workId, id: { notIn: ids } },
    orderBy: { position: "asc" },
    select: { id: true },
  });
  const ordered = [...ids, ...others.map(({ id }) => id)];
  await transaction.$executeRaw`UPDATE Chapter SET position = -position WHERE workId = ${workId}`;
  await transaction.$executeRaw`
    UPDATE Chapter SET position = FIELD(id, ${Prisma.join(ordered)}) WHERE workId = ${workId}
  `;
}

/**
 * Kitabı önizlemedeki haliyle yayınlar. Metinler yeniden veritabanından okunur; önizlemeden sonra
 * değişmiş ya da sayfaları eksik ölçülmüş kitap yayınlanmaz. Okur bundan sonra bu sürümü okur.
 */
export async function publishBook(authorId: string, workId: string, measured: MeasuredItem[]): Promise<Publication> {
  return db().$transaction(
    async (transaction) => {
      const work = await lockWork(transaction, authorId, workId);
      if (work.status === "archived") throw new AccountError(writerMessages.workNotFound);
      if (work.contentRating === "unrated" || !work.contentRatingConfirmedAt) {
        throw new AccountError(writerMessages.publish.rating);
      }
      if (work.contentRating === "adult_18") await refuseMinor(authorId, "publish", transaction);

      const items = await readItems(transaction, workId);
      const isUnchanged = (item: (typeof items)[number], index: number) => {
        const preview = measured.at(index);
        return preview?.id === item.id && preview.updatedAt === item.updatedAt && fitsContent(preview.layout, item.content);
      };
      const empty = items.find(({ kind, content }) => kind === "chapter" && content.trim() === "");
      if (empty) throw new AccountError(writerMessages.publish.empty(empty.title));
      const template = items.find(({ hasTemplate }) => hasTemplate);
      if (template) throw new AccountError(writerMessages.publish.template(template.title));
      if (items.length !== measured.length || !items.every(isUnchanged)) {
        throw new AccountError(writerMessages.publish.changed);
      }

      await numberChapters(transaction, workId, items.flatMap(({ chapterId }) => chapterId ?? []));
      const chapters = await transaction.chapter.findMany({
        where: { workId, status: { not: "archived" } },
        orderBy: { position: "asc" },
        select: { id: true, title: true, position: true, createdAt: true, updatedAt: true, commerceAccess: { select: { id: true } } },
      });
      const sale = await transaction.workSaleConfiguration.findUnique({ where: { workId }, select: { activatedAt: true } });
      const unplanned = sale?.activatedAt ? chapters.find(({ commerceAccess }) => !commerceAccess) : undefined;
      if (unplanned) throw new AccountError(writerMessages.publish.accessPlan(unplanned.title));

      const previous = await transaction.auditLog.findFirst({
        where: { action: "work_published", entityType: "Work", entityId: workId },
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      });
      const { _max } = await transaction.workVersion.aggregate({ where: { workId }, _max: { versionNumber: true } });
      const publishedAt = new Date();
      const positions = new Map(chapters.map(({ id, position }) => [id, position]));
      const chapterItems = items.filter(({ chapterId }) => chapterId !== null);
      const firstVersion = (_max.versionNumber ?? 0) + 1;

      await transaction.workVersion.createMany({
        data: chapterItems.map((item, index) => ({
          workId,
          chapterId: item.chapterId,
          versionNumber: firstVersion + index,
          title: item.title,
          content: item.content,
          contentHash: createHash("sha256").update(item.content).digest("hex"),
          description: layoutPrefix + JSON.stringify(measured[items.indexOf(item)].layout),
        })),
      });
      // Yayın yazma saati değildir: yazar en son yazdığı bölümden sürdürebilsin diye düzenleme saati korunur.
      for (const { id, updatedAt } of chapters) {
        await transaction.chapter.update({ where: { id }, data: { status: "published", publishedAt, updatedAt } });
      }
      await transaction.work.update({
        where: { id: workId },
        data: { status: "published", visibility: "public", isActive: true, publishedAt, archivedAt: null },
      });

      const totalPages = measured.reduce((total, { layout }) => total + layout.pageEnds.length, 0);
      const newChapter = chapters.findLast(({ createdAt }) => previous && createdAt > previous.createdAt);
      await audit(transaction, {
        action: "work_published",
        userId: authorId,
        entity: { type: "Work", id: workId },
        details: {
          bookPublication: {
            version: 1,
            workTitle: work.title,
            totalPages,
            items: items.map(({ id, chapterId, kind, title, content, formatting }, index) => ({
              ...(chapterId ? { type: "chapter", chapterId, chapterPosition: positions.get(chapterId) } : { type: "special" }),
              structureItemId: id,
              position: index + 1,
              kind,
              title,
              subtitle: null,
              content,
              formatting,
              layout: measured[index].layout,
            })),
          },
          chapterId: (newChapter ?? chapters[0]).id,
          contentRating: work.contentRating,
          pageCount: totalPages,
          publicId: work.publicId,
          publicationVersion: firstVersion + chapterItems.length - 1,
          publishedAt,
          publishedChapterCount: chapters.length,
          title: work.title,
        },
      });

      return { workId, isFirst: previous === null, newChapter: newChapter ?? null };
    },
    { timeout: 30_000 },
  );
}
