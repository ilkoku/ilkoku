import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { ListFilters } from "@/lib/reader/filters";
import type { MemberAuthor } from "@/lib/reader/types";
import { db } from "@/server/db";
import { containing } from "@/server/search";

import { authorName, countedComment, visibleWork } from "./visible";
import { filteredWork } from "./works";

/** Yazar havuzu yaş onayından bağımsızdır; 18+ eserler yazar kartına hiç girmez. */
const openWork = visibleWork(false);

const orders: Record<string, (a: MemberAuthor & { latestAt: number }, b: MemberAuthor & { latestAt: number }) => number> = {
  recent: (a, b) => b.latestAt - a.latestAt,
  most_works: (a, b) => b.matchCount - a.matchCount,
  az: (a, b) => a.name.localeCompare(b.name, "tr"),
};

/** Süzgeçlere uyan en az bir açık eseri bulunan yazarlar; `within` listeyi belli yazarlarla sınırlar. */
export async function getAuthors(userId: string, filters: ListFilters, within: Prisma.UserWhereInput = {}) {
  const matching = filteredWork(false, filters);
  const authors = await db().user.findMany({
    where: {
      works: { some: matching },
      ...(filters.city ? { profile: { is: { OR: containing(filters.city).map((city) => ({ city })) } } } : {}),
      AND: within,
    },
    select: {
      id: true,
      publicId: true,
      displayName: true,
      fullName: true,
      username: true,
      bio: true,
      profile: { select: { city: true } },
      readerAuthorFavoritesReceived: { where: { userId }, take: 1, select: { userId: true } },
      _count: { select: { works: { where: matching }, feedbackReceived: { where: { reportStatus: "completed" } } } },
      works: {
        where: matching,
        orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
        take: 3,
        select: { slug: true, title: true, genre: true, contentRating: true, editorReviewStatus: true, publishedAt: true },
      },
    },
  });

  return authors
    .map((author) => {
      const [latest] = author.works;
      return {
        id: author.publicId,
        accountId: author.id,
        name: authorName(author),
        username: author.username?.replace(/^@/, "") ?? null,
        bio: author.bio?.trim() || null,
        city: author.profile?.city?.trim() || null,
        reportCount: author._count.feedbackReceived,
        isFavorite: author.readerAuthorFavoritesReceived.length > 0,
        matchCount: author._count.works,
        metrics: { works: 0, readers: 0, favorites: 0, comments: 0 },
        latestWork: {
          slug: latest.slug,
          title: latest.title,
          genre: latest.genre,
          rating: latest.contentRating,
          review: latest.editorReviewStatus,
        },
        genres: [...new Set(author.works.flatMap(({ genre }) => genre ?? []))],
        latestAt: latest.publishedAt?.getTime() ?? 0,
      };
    })
    .sort((a, b) => orders[filters.sort](a, b) || orders.az(a, b));
}

/** Kartlardaki toplamlar; yalnız ekranda görünen yazarlar için sayılır. */
export async function withMetrics<Author extends MemberAuthor>(authors: Author[]): Promise<Author[]> {
  const works = await db().work.findMany({
    where: { AND: [openWork, { author: { is: { publicId: { in: authors.map(({ id }) => id) } } } }] },
    select: {
      author: { select: { publicId: true } },
      _count: { select: { readingProgress: true, favorites: true, comments: { where: countedComment } } },
    },
  });

  return authors.map((author) => {
    const counts = works.filter((work) => work.author.publicId === author.id).map((work) => work._count);
    const total = (pick: (count: (typeof counts)[number]) => number) => counts.reduce((sum, count) => sum + pick(count), 0);
    return {
      ...author,
      metrics: {
        works: counts.length,
        readers: total((count) => count.readingProgress),
        favorites: total((count) => count.favorites),
        comments: total((count) => count.comments),
      },
    };
  });
}

export const countFavoriteAuthors = (userId: string) => db().readerAuthorFavorite.count({ where: { userId } });

/** Yazar okurun favorisi mi? Favorilenemeyen yazarda (okurun kendisi, açık eseri olmayan) boş döner. */
export async function getAuthorFavorite(userId: string, publicId: string): Promise<boolean | null> {
  const author = await db().user.findFirst({
    where: { publicId, works: { some: openWork }, NOT: { id: userId } },
    select: { readerAuthorFavoritesReceived: { where: { userId }, take: 1, select: { userId: true } } },
  });
  return author && author.readerAuthorFavoritesReceived.length > 0;
}
