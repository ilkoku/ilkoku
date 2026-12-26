import "server-only";

import { createHash } from "node:crypto";

import { emptyContents, hasTemplateText, sections, sectionTemplate, writerMessages } from "@/content/writer";
import { Prisma } from "@/generated/prisma/client";
import { formattingSchema, type Formatting } from "@/lib/reading/manuscript";
import { countWords } from "@/lib/words";
import { frontMatter, isSectionKind, openingKinds, type ItemKind, type SectionKind } from "@/lib/writer/sections";
import type { ItemText, Outline, OutlineItem, SavedText } from "@/lib/writer/types";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";
import { authorName } from "@/server/reader/visible";

import { shiftWritingDay, startWritingDay } from "./days";
import { lockWork } from "./works";

/*
 * Kitap, sıralı satırlardan oluşur. Bölümün metni Chapter kaydında, özel sayfanın metni (iç kapak,
 * önsöz…) satırın kendisindedir. Çöp kutusundaki öğe satırını kaybeder, bölümü arşivlenir.
 */
const itemSelect = {
  id: true,
  kind: true,
  title: true,
  content: true,
  isAutomatic: true,
  updatedAt: true,
  chapter: { select: { id: true, title: true, content: true, updatedAt: true, formatting: { select: { formatting: true } } } },
} satisfies Prisma.BookStructureItemSelect;

type ItemRecord = Prisma.BookStructureItemGetPayload<{ select: typeof itemSelect }>;

const kindOf = (kind: string): ItemKind => (isSectionKind(kind) ? kind : "chapter");
const labelOf = (kind: string) => (isSectionKind(kind) ? sections[kind].label : "Bölüm");

function readFormatting(text: string | undefined): Formatting | null {
  try {
    return formattingSchema.parse(JSON.parse(text ?? "null"));
  } catch {
    return null;
  }
}

/** Otomatik sayfanın metnini site yazar; onda yazarın değiştirebildiği yalnız başlıktır. */
const versionOf = ({ title, content, formatting, isAutomatic }: Pick<ItemText, "title" | "content" | "formatting" | "isAutomatic">) =>
  createHash("sha256")
    .update(JSON.stringify(isAutomatic ? [title] : [title, content, formatting]))
    .digest("hex");

const toText = ({ id, kind, title, content, isAutomatic, updatedAt, chapter }: ItemRecord): ItemText => {
  const text = {
    title: chapter?.title ?? title ?? labelOf(kind),
    content: chapter?.content ?? content ?? "",
    formatting: readFormatting(chapter?.formatting?.formatting),
    isAutomatic,
  };
  return {
    ...text,
    id,
    kind: kindOf(kind),
    words: isAutomatic ? 0 : countWords(text.content),
    hasTemplate: hasTemplateText(kindOf(kind), text.content),
    updatedAt: (chapter?.updatedAt ?? updatedAt).toISOString(),
    version: versionOf(text),
  };
};

const toOutlineItem = ({ id, kind, title, words, isAutomatic, hasTemplate }: OutlineItem): OutlineItem => ({
  id,
  kind,
  title,
  words,
  isAutomatic,
  hasTemplate,
});

const nextItemPosition = async (transaction: Transaction, workId: string) => {
  const { _max } = await transaction.bookStructureItem.aggregate({ where: { workId }, _max: { position: true } });
  return (_max.position ?? 0) + 1;
};

/** Kitap yapısı eklenmeden önce yazılmış bölümleri kitabın sonuna dizer. */
async function addMissingChapters(transaction: Transaction, workId: string) {
  const chapters = await transaction.chapter.findMany({
    where: { workId, status: { not: "archived" }, structureItem: null, trashItem: null },
    orderBy: { position: "asc" },
    select: { id: true, authorId: true },
  });
  if (chapters.length === 0) return;

  const first = await nextItemPosition(transaction, workId);
  await transaction.bookStructureItem.createMany({
    data: chapters.map(({ id, authorId }, index) => ({
      workId,
      authorId,
      chapterId: id,
      kind: "chapter",
      position: first + index,
    })),
  });
}

/** Satırları verilen sıraya dizer. Sıra numarası eserde tek olduğu için önce eksi sayılara çekilir. */
async function arrange(transaction: Transaction, workId: string, ids: string[]) {
  if (ids.length === 0) return;
  await transaction.$executeRaw`UPDATE BookStructureItem SET position = -position WHERE workId = ${workId}`;
  await transaction.$executeRaw`
    UPDATE BookStructureItem SET position = FIELD(id, ${Prisma.join(ids)}) WHERE workId = ${workId}
  `;
}

function readIds(transaction: Transaction, workId: string) {
  return transaction.bookStructureItem.findMany({
    where: { workId },
    orderBy: { position: "asc" },
    select: { id: true, kind: true },
  });
}

export async function readItems(transaction: Transaction, workId: string): Promise<(ItemText & { chapterId: string | null })[]> {
  const items = await transaction.bookStructureItem.findMany({
    where: { workId },
    orderBy: { position: "asc" },
    select: itemSelect,
  });
  return items.map((item) => ({ ...toText(item), chapterId: item.chapter?.id ?? null }));
}

async function readOutline(transaction: Transaction, workId: string): Promise<Outline> {
  const items = await readItems(transaction, workId);
  const trash = await transaction.bookTrashItem.findMany({ where: { workId }, orderBy: { trashedAt: "desc" } });
  return {
    items: items.map(toOutlineItem),
    trash: trash.map(({ id, kind, title, content, isAutomatic, trashedAt }) => ({
      id,
      kind: kindOf(kind),
      title,
      words: isAutomatic ? 0 : countWords(content),
      isAutomatic,
      hasTemplate: hasTemplateText(kindOf(kind), content),
      trashedAt: trashedAt.toISOString(),
    })),
  };
}

/** Kitabın yapısını değiştiren her işlem: eseri kilitler, eksik satırları tamamlar, yeni yapıyı döndürür. */
function changeBook<Value extends object>(
  authorId: string,
  workId: string,
  change: (transaction: Transaction, work: Awaited<ReturnType<typeof lockWork>>) => Promise<Value>,
): Promise<Value & { outline: Outline }> {
  return db().$transaction(
    async (transaction) => {
      const work = await lockWork(transaction, authorId, workId);
      await addMissingChapters(transaction, workId);
      const value = await change(transaction, work);
      return { ...value, outline: await readOutline(transaction, workId) };
    },
    { timeout: 20_000 },
  );
}

export const openBook = (authorId: string, workId: string) =>
  changeBook(authorId, workId, async (_, work) => ({ work }));

export async function getItem(authorId: string, workId: string, itemId: string): Promise<ItemText> {
  const item = await db().bookStructureItem.findFirst({ where: { id: itemId, workId, authorId }, select: itemSelect });
  if (!item) throw new AccountError(writerMessages.itemNotFound);
  return toText(item);
}

/** Bütün sayfaların metinleri; yayın önizlemesi bunları ölçer. */
export async function getItems(authorId: string, workId: string): Promise<ItemText[]> {
  await db().work.findFirstOrThrow({ where: { id: workId, authorId }, select: { id: true } });
  const items = await readItems(db(), workId);
  return items.map(({ content, formatting, updatedAt, version, ...item }) => ({
    ...toOutlineItem(item),
    content,
    formatting,
    updatedAt,
    version,
  }));
}

export type ItemDraft = {
  title: string;
  content: string;
  formatting: Formatting | null;
  /** Yazarın üstüne yazdığı sürüm; boşsa kayıttaki ne olursa olsun üstüne yazılır. */
  seen: string | null;
};

const isPlain = ({ marks, fontSizes, paragraphs }: Formatting) =>
  marks.length + fontSizes.length + paragraphs.length === 0;

/** Metni kaydeder. Yayındaki bölümün okurdaki metni değişmez; okur yayınlanan sürümü okur. */
export async function saveItem(
  authorId: string,
  workId: string,
  itemId: string,
  { title, content, formatting, seen }: ItemDraft,
): Promise<SavedText> {
  await startWritingDay(authorId);
  const updatedAt = new Date();

  return db().$transaction(async (transaction) => {
    await lockWork(transaction, authorId, workId);
    const read = () => transaction.bookStructureItem.findFirst({ where: { id: itemId, workId, authorId }, select: itemSelect });
    const item = await read();
    if (!item) throw new AccountError(writerMessages.itemNotFound);
    if (seen !== null && seen !== toText(item).version) return { isStale: true };

    const chapterId = item.chapter?.id;
    if (!chapterId) {
      await transaction.bookStructureItem.update({
        where: { id: itemId },
        data: item.isAutomatic ? { title, updatedAt } : { title, content, updatedAt },
      });
    } else {
      await transaction.chapter.update({ where: { id: chapterId }, data: { title, content } });
      if (formatting && !isPlain(formatting)) {
        const data = { formatting: JSON.stringify(formatting) };
        await transaction.chapterFormatting.upsert({ where: { chapterId }, create: { chapterId, ...data }, update: data });
      } else {
        await transaction.chapterFormatting.deleteMany({ where: { chapterId } });
      }
    }
    await transaction.work.update({ where: { id: workId }, data: { updatedAt } });

    const saved = await read();
    return { isStale: false, at: updatedAt.toISOString(), version: saved ? toText(saved).version : "" };
  });
}

export const addChapter = (authorId: string, workId: string) =>
  changeBook(authorId, workId, async (transaction) => {
    // Çöp kutusundaki bölümler de numara tutar; yeni bölüm hepsinden sonra gelir.
    const { _max } = await transaction.chapter.aggregate({ where: { workId }, _max: { position: true } });
    const position = (_max.position ?? 0) + 1;
    const item = await transaction.bookStructureItem.create({
      data: {
        kind: "chapter",
        position: await nextItemPosition(transaction, workId),
        work: { connect: { id: workId } },
        author: { connect: { id: authorId } },
        chapter: { create: { workId, authorId, title: `Bölüm ${position}`, content: "", position } },
      },
    });
    // Teşekkür, Yazar Hakkında gibi kapanış sayfaları kitabın sonunda kalır.
    const others = (await readIds(transaction, workId)).filter(({ id }) => id !== item.id);
    const place = others.findLastIndex(({ kind }) => kind === "chapter" || openingKinds.includes(kindOf(kind))) + 1;
    if (place < others.length) await arrange(transaction, workId, others.map(({ id }) => id).toSpliced(place, 0, item.id));
    return { itemId: item.id };
  });

async function createSection(transaction: Transaction, workId: string, authorId: string, kind: SectionKind) {
  const work = await transaction.work.findUniqueOrThrow({
    where: { id: workId },
    select: {
      title: true,
      author: { select: { displayName: true, fullName: true } },
      structureItems: { where: { kind }, select: { id: true } },
      trashItems: { where: { kind }, select: { id: true } },
    },
  });
  const { label } = sections[kind];
  if (work.structureItems.length > 0) throw new AccountError(writerMessages.duplicate(label));
  if (work.trashItems.length > 0) throw new AccountError(writerMessages.inTrash(label));

  return transaction.bookStructureItem.create({
    data: {
      workId,
      authorId,
      kind,
      title: label,
      content: kind === "toc" ? await contentsOf(transaction, workId) : sectionTemplate(kind, work.title, authorName(work.author)),
      position: await nextItemPosition(transaction, workId),
      isAutomatic: kind === "toc",
    },
  });
}

/** İçindekiler sayfasının metni: ön sayfalar dışındaki başlıklar, kitap sırasıyla. */
async function contentsOf(transaction: Transaction, workId: string) {
  const items = await readItems(transaction, workId);
  const titles = items.filter(({ kind }) => kind !== "toc" && !frontMatter.includes(kind)).map(({ title }) => title);
  return titles.join("\n\n") || emptyContents;
}

/** Kitabın başındaki sayfa, menüde kendinden önce gelen baş sayfaların arkasına konur; diğerleri sonda kalır. */
async function moveToPlace(transaction: Transaction, workId: string, itemId: string, kind: SectionKind) {
  const before = openingKinds.slice(0, openingKinds.indexOf(kind));
  if (!openingKinds.includes(kind)) return;

  const others = (await readIds(transaction, workId)).filter(({ id }) => id !== itemId);
  const place = others.findLastIndex((item) => before.includes(kindOf(item.kind))) + 1;
  await arrange(transaction, workId, others.map(({ id }) => id).toSpliced(place, 0, itemId));
}

export const addSection = (authorId: string, workId: string, kind: SectionKind) =>
  changeBook(authorId, workId, async (transaction) => {
    const { id, content, isAutomatic } = await createSection(transaction, workId, authorId, kind);
    await moveToPlace(transaction, workId, id, kind);
    if (!isAutomatic) await shiftWritingDay(transaction, authorId, countWords(content ?? ""));
    return { itemId: id };
  });

export const reorderItems = (authorId: string, workId: string, ids: string[]) =>
  changeBook(authorId, workId, async (transaction) => {
    const current = await readIds(transaction, workId);
    if (current.length !== new Set(ids).size || current.some(({ id }) => !ids.includes(id))) {
      throw new AccountError(writerMessages.staleOrder);
    }
    await arrange(transaction, workId, ids);
    return {};
  });

/** İçerik eksildiği ya da geri geldiği için eser yeniden yayınlanana kadar okurlara kapanır. */
const closeToReaders = (transaction: Transaction, workId: string) =>
  transaction.work.update({ where: { id: workId }, data: { status: "draft", visibility: "private", publishedAt: null } });

export const trashItem = (authorId: string, workId: string, itemId: string) =>
  changeBook(authorId, workId, async (transaction) => {
    const items = await readItems(transaction, workId);
    const item = items.find(({ id }) => id === itemId);
    if (!item) throw new AccountError(writerMessages.itemNotFound);
    if (item.kind === "chapter" && items.filter(({ kind }) => kind === "chapter").length === 1) {
      throw new AccountError(writerMessages.lastChapter);
    }

    const { chapterId, kind, title, content, isAutomatic } = item;
    await transaction.bookTrashItem.create({
      data: {
        workId,
        authorId,
        structureItemId: itemId,
        chapterId,
        kind,
        title,
        content,
        isAutomatic,
        originalPosition: items.indexOf(item) + 1,
      },
    });
    await transaction.bookStructureItem.delete({ where: { id: itemId } });
    if (chapterId) {
      await transaction.chapter.update({ where: { id: chapterId }, data: { status: "archived", archivedAt: new Date() } });
    }
    await shiftWritingDay(transaction, authorId, -item.words);
    await arrange(transaction, workId, items.flatMap(({ id }) => (id === itemId ? [] : [id])));
    await closeToReaders(transaction, workId);
    return {};
  });

export const restoreItem = (authorId: string, workId: string, trashId: string) =>
  changeBook(authorId, workId, async (transaction) => {
    const trashed = await transaction.bookTrashItem.findFirst({ where: { id: trashId, workId } });
    if (!trashed) throw new AccountError(writerMessages.trashNotFound);

    const { structureItemId, chapterId, kind, title, content, isAutomatic, originalPosition } = trashed;
    const current = await readIds(transaction, workId);
    if (kind !== "chapter" && current.some((item) => item.kind === kind)) {
      throw new AccountError(writerMessages.duplicate(labelOf(kind)));
    }

    await transaction.bookStructureItem.create({
      data: {
        id: structureItemId,
        workId,
        authorId,
        chapterId,
        kind,
        title: chapterId ? null : title,
        content: chapterId ? null : content,
        isAutomatic,
        position: await nextItemPosition(transaction, workId),
      },
    });
    if (chapterId) {
      await transaction.chapter.update({
        where: { id: chapterId },
        data: { status: "draft", archivedAt: null, publishedAt: null },
      });
    }
    await transaction.bookTrashItem.delete({ where: { id: trashId } });
    if (!isAutomatic) await shiftWritingDay(transaction, authorId, countWords(content));
    await arrange(transaction, workId, current.map(({ id }) => id).toSpliced(originalPosition - 1, 0, structureItemId));
    await closeToReaders(transaction, workId);
    return { itemId: structureItemId };
  });

/** Çöp kutusundakileri kalıcı olarak siler. */
export const emptyTrash = (authorId: string, workId: string) =>
  changeBook(authorId, workId, async (transaction) => {
    const trashed = await transaction.bookTrashItem.findMany({ where: { workId }, select: { chapterId: true } });
    const chapterIds = trashed.flatMap(({ chapterId }) => chapterId ?? []);
    await transaction.bookTrashItem.deleteMany({ where: { workId } });
    await transaction.chapter.deleteMany({ where: { workId, id: { in: chapterIds } } });
    return {};
  });

/** Yayından önce: içindekiler sayfası yoksa eklenir, varsa güncel başlıklarla yazılır. */
export const prepareContents = (authorId: string, workId: string) =>
  changeBook(authorId, workId, async (transaction) => {
    const existing = await transaction.bookStructureItem.findFirst({ where: { workId, kind: "toc" }, select: { id: true } });
    if (existing) {
      const content = await contentsOf(transaction, workId);
      await transaction.bookStructureItem.update({ where: { id: existing.id }, data: { content, isAutomatic: true } });
    } else if ((await transaction.bookTrashItem.count({ where: { workId, kind: "toc" } })) === 0) {
      const { id } = await createSection(transaction, workId, authorId, "toc");
      await moveToPlace(transaction, workId, id, "toc");
    }
    return {};
  });
