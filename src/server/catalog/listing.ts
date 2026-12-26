import "server-only";

import { cache } from "react";

import type { Prisma } from "@/generated/prisma/client";
import {
  genreLabels,
  isDiscoverable,
  isGenre,
  matches,
  type ListedWork,
  type PublicAuthor,
  type PublicGenre,
  type WorkFilters,
  type WorkPage,
} from "@/lib/catalog";
import { slugify } from "@/lib/slug";
import { hasDatabase } from "@/server/database-address";
import { db } from "@/server/db";
import { authorName, publishedChapter, visibleWork } from "@/server/reader/visible";

const worksPerPage = 18;

/** Tek seferde okunan en çok eser. */
const catalogLimit = 5000;

const listedSelect = {
  slug: true,
  title: true,
  subtitle: true,
  description: true,
  genre: true,
  contentRating: true,
  coverUrl: true,
  createdAt: true,
  publishedAt: true,
  updatedAt: true,
  author: { select: { publicId: true, displayName: true, fullName: true, username: true } },
  _count: { select: { chapters: { where: publishedChapter } } },
} satisfies Prisma.WorkSelect;

function toListedWork(work: Prisma.WorkGetPayload<{ select: typeof listedSelect }>): ListedWork {
  return {
    slug: work.slug,
    title: work.title,
    subtitle: work.subtitle ?? undefined,
    description: work.description ?? undefined,
    genre: work.genre ?? "Türsüz",
    rating: work.contentRating,
    coverUrl: work.coverUrl ?? undefined,
    chapterCount: work._count.chapters,
    publishedAt: (work.publishedAt ?? work.createdAt).toISOString(),
    updatedAt: work.updatedAt.toISOString(),
    author: { id: work.author.publicId, name: authorName(work.author), username: work.author.username ?? undefined },
  };
}

/** Giriş yapmamış ziyaretçiye açık eserler, en yenisi önce. 18+ eserler hiçbir açık listede yer almaz. */
async function readWorks(where: Prisma.WorkWhereInput) {
  // Veritabanı ayarlanmadan derlenen site boş kütüphaneyle açılır.
  if (!hasDatabase()) return [];
  const works = await db().work.findMany({
    where: { AND: [visibleWork(false), { language: "tr" }, where] },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: catalogLimit,
    select: listedSelect,
  });
  return works.map(toListedWork);
}

const getCatalog = cache(async () => (await readWorks({})).filter(({ slug }) => isDiscoverable(slug)));

const usedGenres = (works: ListedWork[]) => genreLabels.filter((label) => works.some(({ genre }) => isGenre(genre, label)));

export async function getWorks(filters: WorkFilters, requestedPage = 1): Promise<WorkPage> {
  const catalog = await getCatalog();
  const found = catalog.filter(
    ({ genre, rating, title, subtitle, description, author }) =>
      (!filters.genre || isGenre(genre, filters.genre)) &&
      (!filters.rating || rating === filters.rating) &&
      matches(filters.search, title, subtitle, description, author.name, author.username),
  );
  if (filters.sort === "updated") found.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const pageCount = Math.max(1, Math.ceil(found.length / worksPerPage));
  const page = Math.min(requestedPage, pageCount);

  return {
    works: found.slice((page - 1) * worksPerPage, page * worksPerPage),
    total: found.length,
    page,
    pageCount,
    genres: usedGenres(catalog),
  };
}

/** Bütün açık eserler, son güncellenen önce; site haritası ve RSS için. */
export const getAllWorks = async () => (await getCatalog()).toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt));

/** Yalnız açık eseri bulunan yazarlar listelenir. */
export async function getAuthors(search?: string): Promise<PublicAuthor[]> {
  const authors = new Map<string, PublicAuthor>();
  for (const work of await getCatalog()) {
    const author = authors.get(work.author.id) ?? { ...work.author, works: [] };
    author.works.push(work);
    authors.set(author.id, author);
  }
  return [...authors.values()]
    .filter(({ name, username }) => matches(search, name, username))
    .sort((a, b) => a.name.localeCompare(b.name, "tr"));
}

/** Yazar vitrini. Yalnız demo eseri olan yazarın vitrini de adresiyle açılır. */
export const findAuthor = cache(async (publicId: string): Promise<PublicAuthor | null> => {
  const works = await readWorks({ author: { is: { publicId } } });
  return works.length > 0 ? { ...works[0].author, works } : null;
});

/** Yazarın profilinde kendisi için yazdığı tanıtım. */
export async function getAuthorBio(publicId: string): Promise<string | null> {
  const author = await db().user.findUnique({ where: { publicId }, select: { bio: true } });
  return author?.bio?.trim() || null;
}

/** Yalnız içinde açık eser bulunan türler listelenir. */
export async function getGenres(search?: string): Promise<PublicGenre[]> {
  const catalog = await getCatalog();
  return usedGenres(catalog)
    .filter((label) => matches(search, label))
    .map((label) => ({
      slug: slugify(label),
      label,
      count: catalog.filter(({ genre }) => isGenre(genre, label)).length,
    }));
}

export const getGenre = async (slug: string) => (await getGenres()).find((genre) => genre.slug === slug);
