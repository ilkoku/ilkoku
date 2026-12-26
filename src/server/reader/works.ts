import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { ListFilters } from "@/lib/reader/filters";
import type { MemberWork, Page, ReadingState } from "@/lib/reader/types";
import { readSale, saleSelect } from "@/server/commerce/sale";
import { db } from "@/server/db";
import { containing } from "@/server/search";

import { authorName, countedComment, publishedChapter, readableWork, visibleWork } from "./visible";

export const pageSize = 24;

export type Reader = { id: string; canReadAdult: boolean };

const chapterSelect = { select: { id: true, position: true, title: true } } as const;

const workSelect = (userId: string) =>
  ({
    id: true,
    slug: true,
    title: true,
    description: true,
    genre: true,
    contentRating: true,
    coverUrl: true,
    editorReviewStatus: true,
    publishedAt: true,
    updatedAt: true,
    author: { select: { displayName: true, fullName: true, username: true } },
    chapters: {
      where: publishedChapter,
      orderBy: { position: "asc" },
      select: { id: true, position: true, commerceAccess: { select: { accessType: true } } },
    },
    favorites: { where: { userId }, take: 1, select: { id: true } },
    readingProgress: {
      where: { userId, chapter: { is: publishedChapter } },
      take: 1,
      select: { progressPercent: true, completed: true, completedAt: true, lastReadAt: true, chapter: chapterSelect },
    },
    readingAccesses: {
      where: { userId, chapter: { is: publishedChapter } },
      orderBy: { lastSeenAt: "desc" },
      take: 1,
      select: { lastSeenAt: true, chapter: chapterSelect },
    },
    _count: { select: { comments: { where: countedComment }, favorites: true, readingProgress: true } },
    ...saleSelect(userId),
  }) satisfies Prisma.WorkSelect;

type WorkRecord = Prisma.WorkGetPayload<{ select: ReturnType<typeof workSelect> }>;

/** İlerleme kaydı yoksa eserin en son açılan bölümü "başlanmış" sayılır. */
function readState({ readingProgress: [progress], readingAccesses: [access] }: WorkRecord) {
  if (progress) {
    const { chapter, progressPercent: percent, completed, lastReadAt, completedAt } = progress;
    return { percent, completed, chapter, lastReadAt, completedAt };
  }
  return access
    ? { percent: 0, completed: false, chapter: access.chapter, lastReadAt: access.lastSeenAt, completedAt: null }
    : null;
}

/** Satışın okura söylenişi: hazırlık aşamaları yazarı ilgilendirir, okur yalnız ne yapacağını bilmek ister. */
function describeSale({ isRestricted, isFree }: ReturnType<typeof readSale>, isOwned: boolean): MemberWork["sale"] {
  if (isOwned) return { label: "Kütüphanende", detail: "Bütün bölümleri okuyabilirsin.", isFree };
  if (!isRestricted) return { label: "Ücretsiz", detail: "Bütün bölümleri okuyabilirsin.", isFree };
  return isFree
    ? { label: "0 TL", detail: "Bütün bölümleri okumak için eseri 0 TL ile kütüphanene ekle.", isFree }
    : { label: "Ücretli", detail: "Bütün bölümleri okumak için eseri satın al.", isFree };
}

function toMemberWork(work: WorkRecord): MemberWork {
  const sale = readSale(work);
  const state = readState(work);
  const readable = work.chapters.filter((chapter) => !sale.isLocked(chapter));
  const resumed = readable.find(({ id }) => id === state?.chapter.id);

  const reading: ReadingState | null = state && {
    percent: state.percent,
    completed: state.completed,
    chapter: { position: state.chapter.position, title: state.chapter.title },
    lastReadAt: state.lastReadAt.toISOString(),
    completedAt: state.completedAt?.toISOString() ?? null,
  };

  return {
    id: work.id,
    slug: work.slug,
    title: work.title,
    description: work.description,
    genre: work.genre,
    rating: work.contentRating,
    coverUrl: work.coverUrl,
    author: { name: authorName(work.author), username: work.author.username },
    review: work.editorReviewStatus,
    chapterCount: work.chapters.length,
    readerCount: work._count.readingProgress,
    favoriteCount: work._count.favorites,
    commentCount: work._count.comments,
    sale: describeSale(sale, work.entitlements.length > 0),
    isFavorite: work.favorites.length > 0,
    reading,
    // İlk açılış kapaktan başlar; başlanmış eser kaldığı bölümden sürer.
    readingPath:
      readable.length === 0 ? null : `/oku/${work.slug}/${resumed ? `bolum-${resumed.position}` : "kapak"}`,
    locked: sale.isRestricted,
    publishedAt: (work.publishedAt ?? work.updatedAt).toISOString(),
    updatedAt: work.updatedAt.toISOString(),
  };
}

export const nameSearch = (search: string) =>
  ({
    OR: containing(search).flatMap((text) => [{ displayName: text }, { fullName: text }, { username: text }]),
  }) satisfies Prisma.UserWhereInput;

/** Süzgeçlerin veritabanı karşılığı. */
export function filteredWork(canReadAdult: boolean, { search, genre, rating, review, language }: Omit<ListFilters, "sort" | "page">) {
  const conditions: Prisma.WorkWhereInput[] = [visibleWork(canReadAdult)];
  if (search) {
    conditions.push({
      OR: [
        ...containing(search).flatMap((text) => [{ title: text }, { subtitle: text }]),
        { author: { is: nameSearch(search) } },
      ],
    });
  }
  if (genre) conditions.push({ genre });
  if (rating) conditions.push({ contentRating: rating });
  if (review) conditions.push({ editorReviewStatus: review });
  if (language) conditions.push({ language });
  return { AND: conditions } satisfies Prisma.WorkWhereInput;
}

export function paginate<Item>(items: Item[], requestedPage: number): Page<Item> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(requestedPage, pageCount);
  return { items: items.slice((page - 1) * pageSize, page * pageSize), total: items.length, page, pageCount };
}

/** Keşfet: herkesin gördüğü eser havuzu. Büyüyebileceği için yalnız istenen sayfa okunur. */
export async function discoverWorks(reader: Reader, filters: ListFilters): Promise<Page<MemberWork>> {
  const where = filteredWork(reader.canReadAdult, filters);
  const total = await db().work.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(filters.page, pageCount);
  const works = await db().work.findMany({
    where,
    orderBy: [filters.sort === "updated" ? { updatedAt: "desc" } : { publishedAt: "desc" }, { createdAt: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
    select: workSelect(reader.id),
  });
  return { items: works.map(toMemberWork), total, page, pageCount };
}

/** En az bir kez bitirilmiş eser; şimdi yeniden okunuyor olabilir. */
export const finishedReading = {
  OR: [{ completed: true }, { completedAt: { not: null } }],
} satisfies Prisma.ReadingProgressWhereInput;

const shelves = {
  continue: (userId: string): Prisma.WorkWhereInput => ({
    readingProgress: { none: { userId, completed: true } },
    OR: [
      { readingProgress: { some: { userId, chapter: { is: publishedChapter } } } },
      { readingAccesses: { some: { userId, chapter: { is: publishedChapter } } } },
    ],
  }),
  completed: (userId: string): Prisma.WorkWhereInput => ({
    readingProgress: { some: { ...finishedReading, userId, chapter: { is: publishedChapter } } },
  }),
  favorites: (userId: string): Prisma.WorkWhereInput => ({ favorites: { some: { userId } } }),
};

export type Shelf = keyof typeof shelves;

const byDate = (date: (work: MemberWork) => string | null | undefined) => (a: MemberWork, b: MemberWork) =>
  (date(b) ?? "").localeCompare(date(a) ?? "");

const orders: Record<string, (a: MemberWork, b: MemberWork) => number> = {
  recent: byDate((work) => work.reading?.lastReadAt),
  progress: (a, b) => (b.reading?.percent ?? 0) - (a.reading?.percent ?? 0),
  completed: byDate((work) => work.reading?.completedAt),
  newest: byDate((work) => work.publishedAt),
  updated: byDate((work) => work.updatedAt),
  az: (a, b) => a.title.localeCompare(b.title, "tr"),
};

/** Okurun kendi rafları. Sıralama okurun kaydına bağlı olduğu için burada yapılır. */
export async function getShelf(reader: Reader, shelf: Shelf, filters: Partial<ListFilters> & { sort: string }) {
  const works = await db().work.findMany({
    where: { AND: [filteredWork(reader.canReadAdult, filters), shelves[shelf](reader.id)] },
    select: workSelect(reader.id),
  });
  return works.map(toMemberWork).sort(orders[filters.sort]);
}

/** Ana sayfa için: okurun henüz açmadığı son eserler. */
export async function getUnreadWorks(reader: Reader, take: number): Promise<MemberWork[]> {
  const { id: userId } = reader;
  const works = await db().work.findMany({
    where: {
      AND: [
        visibleWork(reader.canReadAdult),
        { readingProgress: { none: { userId } }, readingAccesses: { none: { userId } } },
      ],
    },
    orderBy: { createdAt: "desc" },
    take,
    select: workSelect(userId),
  });
  return works.map(toMemberWork);
}

/** Tek eser, okurun kaldığı yerle birlikte. Sayfayı açma izni ayrıca aranır. */
export async function findMemberWork(userId: string, slug: string): Promise<MemberWork | null> {
  const work = await db().work.findFirst({
    where: { AND: [readableWork({ id: userId, canReadAdult: true }), { slug }] },
    select: workSelect(userId),
  });
  return work && toMemberWork(work);
}

export const countFavoriteWorks = (userId: string) => db().favorite.count({ where: { userId } });

export const isFavoriteWork = async (userId: string, workId: string) =>
  (await db().favorite.count({ where: { userId, workId } })) > 0;
