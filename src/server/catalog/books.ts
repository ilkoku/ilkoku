import "server-only";

import { createHash } from "node:crypto";
import { cache } from "react";

import type { Prisma } from "@/generated/prisma/client";
import type { PublicWork } from "@/lib/catalog";
import { contentWarnings, readWarnings } from "@/lib/work-content";
import { countWords, estimatedPages, readingMinutes } from "@/lib/words";
import { requireUser } from "@/server/account/session";
import { requireAdult } from "@/server/age/access";
import { db } from "@/server/db";
import { authorName, countedComment, publishedChapter, visibleComment, visibleWork } from "@/server/reader/visible";
import { getBook } from "@/server/reading/book";
import { commenterName } from "@/server/reading/comments";
import { getCompletion } from "@/server/writer/completion";

const latestComments = 5;

const workInclude = {
  author: { select: { publicId: true, displayName: true, fullName: true } },
  chapters: { where: { archivedAt: null }, orderBy: { position: "asc" } },
  comments: {
    where: { ...visibleComment, parentId: null, chapter: { is: publishedChapter } },
    orderBy: { createdAt: "desc" },
    take: latestComments,
    select: { content: true, createdAt: true, user: { select: { displayName: true, fullName: true, username: true } } },
  },
  editorReviewAssignments: {
    orderBy: { assignedAt: "asc" },
    select: { stage: true, status: true, editor: { select: { displayName: true, username: true } } },
  },
  ownershipStamps: { orderBy: { stampedAt: "asc" } },
  versions: { orderBy: { versionNumber: "asc" } },
  _count: { select: { favorites: true, readingProgress: true, comments: { where: countedComment } } },
} satisfies Prisma.WorkInclude;

type WorkRecord = Prisma.WorkGetPayload<{ include: typeof workInclude }>;

const assignmentStatus: Record<string, string> = {
  waiting: "Bekliyor",
  assigned: "Atandı",
  in_progress: "Devam ediyor",
  completed: "Tamamlandı",
};

const eventLabels: Record<string, string> = {
  work_created: "Eser kaydı oluşturuldu",
  ownership_stamp_created: "Sahiplik kanıtı oluşturuldu",
  work_published: "Eser yayımlandı",
};

/** Eser durumu kayıtlarından yalnız inceleme adımları gösterilir; satış ve yayınevi işleri özeldir. */
const reviewEventLabels: Record<string, string> = {
  editor_first_review_claimed: "1. editör incelemesi başladı",
  editor_first_review_completed: "1. editör incelemesi tamamlandı",
  editor_first_review_completed_for_second: "1. editör incelemesi tamamlandı",
  editor_second_review_claimed: "2. editör incelemesi başladı",
  editor_second_review_assigned_specific: "2. editör incelemesi başladı",
  external_second_editor_invite_accepted: "2. editör incelemesi başladı",
  editor_second_review_completed: "2. editör incelemesi tamamlandı",
};

function eventLabel(action: string, metadata: string | null) {
  if (action !== "work_status_changed") return eventLabels[action];
  return reviewEventLabels[/"source":"(\w+)"/.exec(metadata ?? "")?.[1] ?? ""];
}

/** Canlıdaki pasaportla aynı özet: alanların sırası değişirse sonuç da değişir. */
function hashOf({ description, genre, language, subtitle, title, chapters }: WorkRecord) {
  const content = {
    description,
    genre,
    language,
    subtitle,
    title,
    chapters: chapters.map(({ content, position, status, title }) => ({ content, position, status, title })),
  };
  return createHash("sha256").update(JSON.stringify(content)).digest("hex");
}

function getEvents(work: WorkRecord) {
  return db().auditLog.findMany({
    where: {
      action: { in: ["work_created", "ownership_stamp_created", "work_published", "work_status_changed"] },
      OR: [
        { entityType: "Work", entityId: work.id },
        { entityType: "OwnershipStamp", entityId: { in: work.ownershipStamps.map(({ id }) => id) } },
      ],
    },
    orderBy: { createdAt: "asc" },
    select: { action: true, metadata: true, createdAt: true },
  });
}

/** Bölümlerin kitaptaki sayfaları: yayın düzeninden, düzen yoksa kelime sayısından. */
async function getPages(work: WorkRecord, open: WorkRecord["chapters"]) {
  // Sayfa aralıkları herkese aynıdır; erişim hakkı aranacak bir okur yok.
  const book = (await getBook(work.slug, ""))?.book;
  const items = book?.items ?? [];
  const laidOutTotal = items.every(({ startPage }) => startPage !== null) ? (book?.totalPages ?? null) : null;
  const locked = new Set(items.filter(({ isLocked }) => isLocked).map(({ id }) => id));

  let next = 1;
  const pages = new Map<string, { start: number; end: number }>();
  if (laidOutTotal !== null) {
    items.forEach(({ id, startPage }, index) => {
      const end = (items[index + 1]?.startPage ?? laidOutTotal + 1) - 1;
      pages.set(id, { start: startPage ?? 1, end });
    });
  } else {
    for (const { id, content } of open) {
      const start = next;
      next += estimatedPages(countWords(content));
      pages.set(id, { start, end: next - 1 });
    }
  }
  return { pages, locked, total: laidOutTotal ?? next - 1 };
}

const publishedOnly = ({ chapters }: WorkRecord) =>
  chapters.filter(({ status, publishedAt }) => status === "published" && publishedAt);

async function toPublicWork(work: WorkRecord, open = publishedOnly(work)): Promise<PublicWork> {
  const [{ pages, locked, total }, events] = [await getPages(work, open), await getEvents(work)];
  const words = new Map(open.map(({ id, content }) => [id, countWords(content)]));
  const stamp = work.ownershipStamps.find(({ status }) => status === "active") ?? work.ownershipStamps.at(0);
  const firstVersion = work.versions.find(({ chapterId }) => chapterId === null);

  return {
    slug: work.slug,
    title: work.title,
    subtitle: work.subtitle ?? undefined,
    description: work.description ?? undefined,
    genre: work.genre ?? "Türsüz",
    rating: work.contentRating,
    review: work.editorReviewStatus,
    contentWarnings: readWarnings(work.contentWarnings).map((key) => contentWarnings[key]),
    language: "tr",
    completion: await getCompletion(work.id),
    wordCount: [...words.values()].reduce((sum, count) => sum + count, 0),
    pageCount: total,
    coverUrl: work.coverUrl ?? undefined,
    createdAt: work.createdAt.toISOString(),
    publishedAt: (work.publishedAt ?? work.createdAt).toISOString(),
    updatedAt: work.updatedAt.toISOString(),
    author: { id: work.author.publicId, name: authorName(work.author) },
    chapters: open.map(({ id, position, title }) => ({
      position,
      title,
      readingMinutes: readingMinutes(words.get(id) ?? 0),
      pages: pages.get(id) ?? { start: 1, end: 1 },
      isPaid: locked.has(id),
    })),
    comments: work.comments.map(({ content, createdAt, user }) => ({
      author: commenterName(user),
      text: content,
      createdAt: createdAt.toISOString(),
    })),
    commentCount: work._count.comments,
    passport: {
      workId: work.publicId,
      stampCode: stamp?.stampCode,
      verified: stamp && firstVersion ? stamp.contentHash === firstVersion.contentHash : undefined,
      stampedAt: stamp?.stampedAt.toISOString(),
      readerCount: work._count.readingProgress,
      favoriteCount: work._count.favorites,
      currentHash: hashOf(work),
      versions: work.versions.map(({ chapterId, title, contentHash, createdAt }) => ({
        scope: chapterId === null ? "work" : "chapter",
        title: title ?? work.title,
        hash: contentHash,
        createdAt: createdAt.toISOString(),
      })),
      editors: work.editorReviewAssignments.map(({ stage, status, editor }) => ({
        name: editor ? (editor.displayName ?? editor.username ?? "İlkOku Editörü") : "Editör bekleniyor",
        stage: stage === "second" ? 2 : 1,
        status: editor ? (assignmentStatus[status] ?? "Kapandı") : "Görevi henüz bir editör almadı",
      })),
      // Yayınevi başvuruları yazarın özel kaydıdır, herkese açık pasaportta yer almaz.
      publishers: null,
      events: events.flatMap(({ action, metadata, createdAt }) => {
        const label = eventLabel(action, metadata);
        return label ? { label, createdAt: createdAt.toISOString() } : [];
      }),
    },
  };
}

const submissionStatus = {
  pending: "Bekliyor",
  reviewing: "İnceleniyor",
  accepted: "Kabul edildi",
  rejected: "Reddedildi",
  withdrawn: "Geri çekildi",
};

/** Yazarın kendi eserinin pasaportu: taslak bölümleri ve yayınevi süreçlerini de içerir. */
export async function findOwnPassport(authorId: string, workId: string) {
  const record = await db().work.findFirst({ where: { id: workId, authorId }, include: workInclude });
  if (!record) return null;

  const work = await toPublicWork(record, record.chapters);
  const submissions = await db().publisherSubmission.findMany({
    where: { workId, authorId },
    orderBy: { submittedAt: "asc" },
    select: { status: true, submittedAt: true, publisher: { select: { companyName: true } } },
  });
  const publishers = submissions.map(({ status, submittedAt, publisher }) => ({
    name: publisher.companyName,
    status: submissionStatus[status],
    submittedAt: submittedAt.toISOString(),
  }));
  return { status: record.status, work: { ...work, passport: { ...work.passport, publishers } } };
}

/** Yayınevinin açabildiği eserin pasaportu; erişim hakkı `server/publisher/passport` içinde aranır. */
export async function findWorkPassport(where: Prisma.WorkWhereInput) {
  const record = await db().work.findFirst({ where, include: workInclude });
  return record && { status: record.status, work: await toPublicWork(record) };
}

const findRecord = cache((slug: string) =>
  db().work.findFirst({ where: { AND: [visibleWork(true), { slug }] }, include: workInclude }),
);

/** Eser sayfasının verisi. 18+ eserde önce giriş ve onay istenir; `path` dönüş adresidir. */
export async function findBook(slug: string, path: string): Promise<{ work: PublicWork; workId: string; authorId: string } | null> {
  const record = await findRecord(slug);
  if (!record) return null;
  if (record.contentRating === "adult_18") await requireAdult(await requireUser(path), path);
  return { work: await toPublicWork(record), workId: record.id, authorId: record.authorId };
}

/** Sayfa başlığı için; 18+ eserin adı onaydan önce başlıkta da görünmez. */
export async function findBookTitle(slug: string): Promise<PublicWork | null> {
  const record = await findRecord(slug);
  return record && record.contentRating !== "adult_18" ? toPublicWork(record) : null;
}
