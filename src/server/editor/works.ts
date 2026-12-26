import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { EditorWork, WordedWork } from "@/lib/editor/types";
import { lengthOf, type ListFilters } from "@/lib/reader/filters";
import type { Page } from "@/lib/reader/types";
import { countWords } from "@/lib/words";
import { readSale, saleSelect } from "@/server/commerce/sale";
import { db } from "@/server/db";
import { authorName, countedComment, publishedChapter, visibleWork } from "@/server/reader/visible";
import { filteredWork, pageSize, type Reader } from "@/server/reader/works";

/** İncelemeye uygun eser: yayında ve yayımlanmamış bölümü kalmamış. */
export const finishedWork = {
  AND: [
    visibleWork(true),
    {
      chapters: {
        some: publishedChapter,
        none: { archivedAt: null, OR: [{ status: { not: "published" } }, { publishedAt: null }] },
      },
    },
  ],
} satisfies Prisma.WorkWhereInput;

const workSelect = (editorId: string) =>
  ({
    id: true,
    slug: true,
    title: true,
    genre: true,
    contentRating: true,
    language: true,
    coverUrl: true,
    editorReviewStatus: true,
    assignedEditorId: true,
    publishedAt: true,
    updatedAt: true,
    author: { select: { displayName: true, fullName: true, username: true } },
    editorFavorites: { where: { editorId }, take: 1, select: { id: true } },
    _count: {
      select: {
        chapters: { where: publishedChapter },
        comments: { where: countedComment },
        favorites: true,
        readingProgress: true,
      },
    },
    ...saleSelect(editorId),
  }) satisfies Prisma.WorkSelect;

type WorkRecord = Prisma.WorkGetPayload<{ select: ReturnType<typeof workSelect> }>;

const toEditorWork = (work: WorkRecord, editorId: string): EditorWork => ({
  id: work.id,
  slug: work.slug,
  title: work.title,
  genre: work.genre,
  rating: work.contentRating,
  language: work.language,
  coverUrl: work.coverUrl,
  author: { name: authorName(work.author), username: work.author.username },
  review: work.editorReviewStatus,
  isMine: work.assignedEditorId === editorId,
  isFavorite: work.editorFavorites.length > 0,
  chapterCount: work._count.chapters,
  readerCount: work._count.readingProgress,
  favoriteCount: work._count.favorites,
  commentCount: work._count.comments,
  saleLabel: readSale(work).label,
  publishedAt: (work.publishedAt ?? work.updatedAt).toISOString(),
});

export async function findWorks(
  editorId: string,
  where: Prisma.WorkWhereInput,
  order: Pick<Prisma.WorkFindManyArgs, "orderBy" | "skip" | "take">,
): Promise<EditorWork[]> {
  const works = await db().work.findMany({ where, ...order, select: workSelect(editorId) });
  return works.map((work) => toEditorWork(work, editorId));
}

/** Eserlerin yayımlanmış bölümlerindeki kelime sayısı. Metinler uzun olduğu için yalnız gerekince okunur. */
async function countWorkWords(where: Prisma.WorkWhereInput): Promise<Map<string, number>> {
  const chapters = await db().chapter.findMany({
    where: { ...publishedChapter, work: { is: where } },
    select: { workId: true, content: true },
  });
  const words = new Map<string, number>();
  for (const { workId, content } of chapters) words.set(workId, (words.get(workId) ?? 0) + countWords(content));
  return words;
}

async function withWords(works: EditorWork[]): Promise<WordedWork[]> {
  const words = await countWorkWords({ id: { in: works.map(({ id }) => id) } });
  return works.map((work) => ({ ...work, words: words.get(work.id) ?? 0 }));
}

const pageOf = (total: number, requestedPage: number) => {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pageCount);
  return { total, page, pageCount, skip: (page - 1) * pageSize };
};

async function pageWorks(editorId: string, where: Prisma.WorkWhereInput, requestedPage: number): Promise<Page<EditorWork>> {
  const { skip, ...page } = pageOf(await db().work.count({ where }), requestedPage);
  return { ...page, items: await findWorks(editorId, where, { orderBy: { updatedAt: "desc" }, skip, take: pageSize }) };
}

/** Keşfet: okurla aynı ortak havuz. */
export async function discoverWorks({ id, canReadAdult }: Reader, filters: ListFilters) {
  const where = filteredWork(canReadAdult, filters);
  if (!filters.length) return pageWorks(id, where, filters.page);

  const words = await countWorkWords(where);
  const matching = [...words].filter(([, count]) => lengthOf(count) === filters.length).map(([workId]) => workId);
  return pageWorks(id, { id: { in: matching } }, filters.page);
}

/** Editörün incelemesini tamamladığı, yayındaki eserler. */
export const getSelections = ({ id, canReadAdult }: Reader, filters: ListFilters) =>
  pageWorks(
    id,
    {
      AND: [
        filteredWork(canReadAdult, filters),
        {
          editorReviewStatus: "completed",
          OR: [
            { assignedEditorId: id },
            { editorReviewAssignments: { some: { editorId: id, stage: "second", status: "completed" } } },
          ],
        },
      ],
    },
    filters.page,
  );

/** Son eklenen favori başta. */
export async function getFavorites({ id, canReadAdult }: Reader, filters: ListFilters): Promise<Page<WordedWork>> {
  const where = { editorId: id, work: { is: filteredWork(canReadAdult, filters) } };
  const { skip, ...page } = pageOf(await db().editorFavorite.count({ where }), filters.page);
  const favorites = await db().editorFavorite.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip,
    take: pageSize,
    select: { work: { select: workSelect(id) } },
  });
  return { ...page, items: await withWords(favorites.map(({ work }) => toEditorWork(work, id))) };
}

export async function getRecommendations({ id, canReadAdult }: Reader) {
  const recommendations = await db().editorRecommendation.findMany({
    where: { recipientEditorId: id, work: { is: visibleWork(canReadAdult) } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      senderEditor: { select: { displayName: true, fullName: true } },
      work: { select: workSelect(id) },
    },
  });
  const works = await withWords(recommendations.map(({ work }) => toEditorWork(work, id)));
  return recommendations.map((recommendation, index) => ({
    id: recommendation.id,
    sender: authorName(recommendation.senderEditor),
    work: works[index],
  }));
}

export const isEditorFavorite = async (editorId: string, workId: string) =>
  (await db().editorFavorite.count({ where: { editorId, workId } })) > 0;

export async function toggleFavorite(editorId: string, workId: string) {
  const favorite = { editorId, workId };
  const { count } = await db().editorFavorite.deleteMany({ where: favorite });
  if (count > 0) return;

  const work = await db().work.findFirst({ where: { AND: [visibleWork(true), { id: workId }] }, select: { id: true } });
  if (work) await db().editorFavorite.create({ data: favorite });
}
