import "server-only";

import { z } from "zod";

import { readingPage } from "@/content/reader";
import type { PersonalBookAnnotation, User } from "@/generated/prisma/client";
import type { BookItem } from "@/lib/reading/book";
import type { Layout } from "@/lib/reading/layout";
import { isPointMark, selectionLimit, type Mark, type NewMark, type Range } from "@/lib/reading/marks";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";

import { getText, type OpenBook } from "./book";
import { getReadableBook } from "./open";

const { marks: texts } = readingPage;
const previewLength = 90;

/** Canlı sitenin sayfa üstündeki nokta kaydı; işaretler iki sitede de aynı sayfada görünsün diye yazılır. */
const pagePointSchema = z.object({
  kind: z.literal("page_point"),
  version: z.literal(1),
  pageIndex: z.int().min(0),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
});

type Text = { content: string; layout: Layout | null };

const pageRange = ({ pageEnds }: Layout, page: number): Range => ({
  start: page === 0 ? 0 : (pageEnds[page - 1] ?? 0),
  end: pageEnds[page] ?? pageEnds[pageEnds.length - 1],
});

/** Boşluğa düşen noktayı en yakın harfe taşır. */
function nearestLetter(content: string, at: number): number {
  if (/\S/.test(content[at] ?? "")) return at;
  if (at > 0 && /\S/.test(content[at - 1] ?? "")) return at - 1;
  const next = content.slice(at).search(/\S/);
  return next === -1 ? Math.max(0, content.trimEnd().length - 1) : at + next;
}

function toPagePoint({ layout }: Text, offset: number) {
  const pageIndex = layout
    ? Math.max(
        0,
        layout.pageEnds.findIndex((end) => end > offset),
      )
    : 0;
  const page = layout && pageRange(layout, pageIndex);
  const y = page && page.end > page.start ? (offset - page.start) / (page.end - page.start) : 0;
  return JSON.stringify({ kind: "page_point", version: 1, pageIndex, x: 0.12, y } satisfies z.infer<typeof pagePointSchema>);
}

/** Harf sırası yazılmamış eski iğnenin, sayfadaki yüksekliğine göre yaklaşık yeri. */
function offsetOfPagePoint({ layout }: Text, pathData: string | null): number | null {
  if (!layout || !pathData) return null;
  try {
    const { pageIndex, y } = pagePointSchema.parse(JSON.parse(pathData));
    const page = pageRange(layout, pageIndex);
    return Math.floor(page.start + (page.end - page.start) * y);
  } catch {
    return null;
  }
}

/** Eser yeniden yayınlanıp metin kaydıysa işaret, seçilen sözlerin en yakın geçtiği yere taşınır. */
function placeOf(
  content: string,
  { startOffset: start, endOffset: end, selectedText }: PersonalBookAnnotation,
): Range | null {
  if (start === null || end === null || !selectedText) return null;
  if (content.slice(start, end) === selectedText) return { start, end };

  const before = content.lastIndexOf(selectedText, start);
  const after = content.indexOf(selectedText, start);
  const nearest = before === -1 || (after !== -1 && after - start < start - before) ? after : before;
  return nearest === -1 ? null : { start: nearest, end: nearest + selectedText.length };
}

/** İğnenin durduğu sözcükten başlayan, sözcük ortasında kesilmeyen kısa alıntı. */
function previewOf(content: string, at: number): string {
  const start = content.slice(0, at).search(/\S+$/);
  const rest = content.slice(start === -1 ? at : start).trimStart();
  return rest.length <= previewLength ? rest : `${rest.slice(0, previewLength).replace(/\s+\S*$/, "")}…`;
}

function toMark(text: Text, saved: PersonalBookAnnotation): Mark {
  const { id, type, note } = saved;
  if (!isPointMark(type)) return { id, type, note, place: placeOf(text.content, saved), text: saved.selectedText ?? "" };

  const offset = saved.startOffset ?? offsetOfPagePoint(text, saved.pathData);
  if (offset === null || offset > text.content.length) return { id, type, note, place: null, text: "" };
  const start = nearestLetter(text.content, offset);
  return { id, type, note, place: { start, end: start }, text: previewOf(text.content, start) };
}

/** Üyenin kitabın bu parçasındaki işaretleri. */
export async function getMarks(userId: string, opened: OpenBook, item: BookItem): Promise<Mark[]> {
  const [text, saved] = await Promise.all([
    getText(opened, item),
    db().personalBookAnnotation.findMany({
      where: { userId, workId: opened.workId, publicationItemId: item.marksId },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    }),
  ]);
  return saved.map((mark) => toMark(text, mark));
}

/** Kitabı ve parçasını yeniden açar: işaret yalnız okunabilen bir sayfaya konur. */
async function findItem(user: User, slug: string, marksId: string) {
  const opened = await getReadableBook(user, slug);
  const item = opened?.book.items.find((other) => other.marksId === marksId);
  if (!opened || !item || item.isLocked || item.isContents) throw new AccountError(texts.unavailable);
  return { workId: opened.workId, text: await getText(opened, item) };
}

export async function addMark(
  user: User,
  slug: string,
  marksId: string,
  { type, start, end, note }: NewMark,
): Promise<Mark> {
  const { workId, text } = await findItem(user, slug, marksId);
  const { content } = text;
  const isPoint = isPointMark(type);
  if (start >= content.length || (!isPoint && (end <= start || end > content.length))) throw new AccountError(texts.outside);
  if (end - start > selectionLimit) throw new AccountError(texts.tooLong);
  if (type === "note" && !note) throw new AccountError(texts.invalidNote);

  const at = nearestLetter(content, start);
  const data = {
    userId: user.id,
    workId,
    publicationItemId: marksId,
    type,
    ...(isPoint
      ? { startOffset: at, endOffset: at, pathData: toPagePoint(text, at) }
      : { startOffset: start, endOffset: end, selectedText: content.slice(start, end) }),
    note: type === "note" ? note : null,
  };

  const saved = await db().$transaction(async (transaction) => {
    // Bir eserde tek "kaldığım yer" olur.
    if (type === "reading_position")
      await transaction.personalBookAnnotation.deleteMany({ where: { userId: user.id, workId, type } });
    return transaction.personalBookAnnotation.create({ data });
  });
  return toMark(text, saved);
}

export async function editNote(userId: string, id: string, note: string) {
  const { count } = await db().personalBookAnnotation.updateMany({ where: { id, userId, type: "note" }, data: { note } });
  if (count === 0) throw new AccountError(texts.unavailable);
}

/** İşaret başka bir sekmede silinmiş olabilir; sonuç yine istenen gibidir. */
export const removeMark = (userId: string, id: string) => db().personalBookAnnotation.deleteMany({ where: { id, userId } });

export const clearMarks = (userId: string, marksId: string) =>
  db().personalBookAnnotation.deleteMany({ where: { userId, publicationItemId: marksId } });
