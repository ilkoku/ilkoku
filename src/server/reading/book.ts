import "server-only";

import { cache } from "react";
import { z } from "zod";

import { bookSections } from "@/content/reader";
import type { Book, BookItem, Manuscript } from "@/lib/reading/book";
import { fitsContent, layoutPrefix, layoutSchema, toAuthorPage, type Layout } from "@/lib/reading/layout";
import { toParagraphs } from "@/lib/reading/manuscript";
import { readSale, saleSelect } from "@/server/commerce/sale";
import { db } from "@/server/db";
import { authorName, publishedChapter, readableWork } from "@/server/reader/visible";

const publishedItem = {
  structureItemId: z.string().min(1),
  title: z.string().min(1),
  content: z.string(),
  formatting: z.unknown().optional(),
  layout: layoutSchema,
};

/** Yazar "Yayınla" dediğinde denetim kaydına yazılan kitap; okur hep bu sürümü okur. */
const publicationSchema = z.object({
  bookPublication: z.object({
    version: z.literal(1),
    items: z.array(
      z.discriminatedUnion("type", [
        z.object({ ...publishedItem, type: z.literal("chapter"), chapterId: z.string() }),
        z.object({ ...publishedItem, type: z.literal("special"), kind: z.string() }),
      ]),
    ),
  }),
});

type Text = { content: string; formatting?: unknown; layout: Layout | null };

const parseJson = (text: string | null | undefined): unknown => {
  try {
    return JSON.parse(text ?? "null");
  } catch {
    return null;
  }
};

/** Tek başına yayımlanmış bölümün son sürümü; sürüm yoksa bölümün kendi metni. */
async function getChapterText(chapterId: string): Promise<Text> {
  const chapter = await db().chapter.findUniqueOrThrow({
    where: { id: chapterId },
    select: {
      content: true,
      versions: {
        where: { description: { startsWith: layoutPrefix } },
        orderBy: { versionNumber: "desc" },
        take: 1,
        select: { content: true, description: true },
      },
    },
  });
  const [version] = chapter.versions;
  const layout = layoutSchema.safeParse(parseJson(version?.description?.slice(layoutPrefix.length)));
  return {
    content: version?.content ?? chapter.content,
    formatting: null,
    layout: layout.data ?? null,
  };
}

/**
 * Kitabın kapağı, sırası ve kilitleri; metinler ayrıca okunur. Görevdeki editör ve eseri
 * yayımlayacak yayınevi metnin tamamını okuduğu için `isUnlocked` satış kilitlerini kaldırır.
 */
export const getBook = cache(async (slug: string, readerId: string, isUnlocked = false) => {
  const work = await db().work.findFirst({
    where: { AND: [readableWork({ id: readerId, canReadAdult: true }), { slug }] },
    select: {
      id: true,
      slug: true,
      title: true,
      coverUrl: true,
      genre: true,
      contentRating: true,
      authorId: true,
      author: { select: { displayName: true, fullName: true } },
      chapters: {
        where: publishedChapter,
        orderBy: { position: "asc" },
        select: { id: true, title: true, position: true, commerceAccess: { select: { accessType: true } } },
      },
      ...saleSelect(readerId),
    },
  });
  if (!work) return null;

  const record = await db().auditLog.findFirst({
    where: { action: "work_published", entityType: "Work", entityId: work.id, metadata: { contains: '"bookPublication"' } },
    orderBy: { createdAt: "desc" },
    select: { metadata: true },
  });
  const publication = publicationSchema.safeParse(parseJson(record?.metadata));

  const sale = readSale(work);
  const chapters = new Map(work.chapters.map((chapter) => [chapter.id, chapter]));
  const texts = new Map<string, Text>();
  const items: BookItem[] = [];
  let page = 1;

  const addChapter = (
    chapter: (typeof work.chapters)[number],
    title: string,
    startPage: number | null,
    marksId = chapter.id,
  ) => {
    const { id, position } = chapter;
    items.push({
      id,
      chapter: position,
      label: `${position}. Bölüm`,
      title,
      path: `/oku/${work.slug}/bolum-${position}`,
      startPage,
      isContents: false,
      isLocked: !isUnlocked && sale.isLocked(chapter),
      marksId,
    });
    chapters.delete(id);
  };

  for (const item of publication.data?.bookPublication.items ?? []) {
    const startPage = page;
    page += item.layout.pageEnds.length;

    if (item.type === "chapter") {
      const chapter = chapters.get(item.chapterId);
      // Sonradan yayından kaldırılan bölüm eski kitapta kalmış olabilir.
      if (!chapter) continue;
      texts.set(chapter.id, item);
      addChapter(chapter, item.title, startPage, item.structureItemId);
    } else {
      const { structureItemId: id, title, kind } = item;
      const isContents = kind === "toc";
      texts.set(id, item);
      items.push({
        id,
        chapter: null,
        label: bookSections[kind] ?? title,
        title,
        path: isContents ? `/oku/${work.slug}/icindekiler` : `/oku/${work.slug}/sayfa/${id}`,
        startPage,
        isContents,
        isLocked: false,
        marksId: id,
      });
    }
  }
  // Kitap düzeni hiç kaydedilmemiş ya da sonradan eklenmiş bölümler.
  for (const chapter of [...chapters.values()]) addChapter(chapter, chapter.title, null);

  const book: Book = {
    slug: work.slug,
    title: work.title,
    author: authorName(work.author),
    coverUrl: work.coverUrl,
    genre: work.genre,
    totalPages: page > 1 ? page - 1 : null,
    items,
  };
  return { workId: work.id, authorId: work.authorId, isAdult: work.contentRating === "adult_18", book, texts };
});

export type OpenBook = NonNullable<Awaited<ReturnType<typeof getBook>>>;

/** Parçanın yazarın yayınladığı metni ve sayfa düzeni; düzen bu metne uymuyorsa boştur. */
export async function getText({ texts }: OpenBook, { id }: BookItem): Promise<Text> {
  const { layout, ...text } = texts.get(id) ?? (await getChapterText(id));
  return { ...text, layout: layout && fitsContent(layout, text.content) ? layout : null };
}

/** Kilitli parça metinsiz döner; metin sunucudan hiç çıkmaz. */
export async function getManuscript(opened: OpenBook, item: BookItem): Promise<Manuscript> {
  if (item.isLocked) return { item, paragraphs: [], authorPage: null };

  const { content, formatting, layout } = await getText(opened, item);
  return {
    item,
    paragraphs: toParagraphs(content, formatting, layout ? { ends: layout.pageEnds, first: item.startPage ?? 1 } : null),
    authorPage: layout && toAuthorPage(layout),
  };
}

const facingLength = 4000;

/** Karşı sayfada görünecek kadar metin: sonraki parçanın yalnız başı gönderilir. */
export function openingOf(manuscript: Manuscript): Manuscript {
  let length = 0;
  const paragraphs = manuscript.paragraphs.filter(({ runs }) => {
    const isVisible = length < facingLength;
    length += runs.reduce((total, run) => total + ("text" in run ? run.text.length : 0), 0);
    return isVisible;
  });
  return { ...manuscript, paragraphs };
}
