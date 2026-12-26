import "server-only";

import { db } from "@/server/db";
import { publishedChapter, readableWork } from "@/server/reader/visible";
import type { Reader } from "@/server/reader/works";

/** Kısa bir göz atma okuma sayılmasın diye ilk kayıttan önce aranan koşullar. */
const minimumSeconds = 20;
const minimumPercent = 10;
/** Son bölümde bu orana ulaşan okur eseri bitirmiş sayılır. */
const completionPercent = 90;

/** `chapterPercent` okunan son yer, `position` ekrandaki ilk sayfanın başıdır. */
export type ProgressReport = { chapterId: string; activeSeconds: number; chapterPercent: number; position: number };
export type SavedProgress = { percent: number; completed: boolean };

/** Bölüm içindeki ilerlemeyi eserin ilerlemesine çevirip kaydeder; koşul sağlanmadıysa boş döner. */
export async function recordProgress(reader: Reader, report: ProgressReport): Promise<SavedProgress | null> {
  const { chapterId, activeSeconds, chapterPercent, position } = report;
  if (activeSeconds < minimumSeconds || chapterPercent < minimumPercent) return null;

  const work = await db().work.findFirst({
    where: { AND: [readableWork(reader), { chapters: { some: { ...publishedChapter, id: chapterId } } }] },
    select: { id: true, chapters: { where: publishedChapter, orderBy: { position: "asc" }, select: { id: true } } },
  });
  if (!work) return null;

  const key = { userId_workId: { userId: reader.id, workId: work.id } };
  const existing = await db().readingProgress.findUnique({ where: key });

  const count = work.chapters.length;
  const index = work.chapters.findIndex(({ id }) => id === chapterId);
  // İlk kayıt eseri bitiremez: son bölümü açıp kapatan okur eseri okumuş sayılmaz.
  const finishesNow = existing !== null && index === count - 1 && chapterPercent >= completionPercent;
  const completed = existing?.completed || finishesNow;
  const reached = Math.round(((index + chapterPercent / 100) / count) * 100);
  const now = new Date();

  const saved = {
    chapterId,
    completed,
    // Yeniden okunan eserin ilk bitirilişi silinmez.
    completedAt: existing?.completedAt ?? (completed ? now : null),
    lastPosition: position,
    lastReadAt: now,
    progressPercent: completed ? 100 : Math.min(99, Math.max(existing?.progressPercent ?? 0, reached, 1)),
  };
  await db().readingProgress.upsert({
    where: key,
    create: { ...saved, userId: reader.id, workId: work.id },
    update: saved,
  });
  return { percent: saved.progressPercent, completed };
}

/** Eseri baştan başlatır ve ilk bölümün adresini verir; eser Tamamlananlar'da kalır. */
export async function restartReading(reader: Reader, workId: string): Promise<string | null> {
  const work = await db().work.findFirst({
    where: { AND: [readableWork(reader), { id: workId }] },
    select: {
      slug: true,
      chapters: { where: publishedChapter, orderBy: { position: "asc" }, take: 1, select: { id: true, position: true } },
    },
  });
  const chapter = work?.chapters[0];
  if (!work || !chapter) return null;

  const fresh = {
    chapterId: chapter.id,
    completed: false,
    lastPosition: 0,
    lastReadAt: new Date(),
    progressPercent: 0,
  };
  await db().readingProgress.upsert({
    where: { userId_workId: { userId: reader.id, workId } },
    create: { ...fresh, userId: reader.id, workId },
    update: fresh,
  });
  return `/oku/${work.slug}/bolum-${chapter.position}?sayfa=1`;
}

export const getProgress = (userId: string, workId: string) =>
  db().readingProgress.findUnique({
    where: { userId_workId: { userId, workId } },
    select: { chapterId: true, progressPercent: true, lastPosition: true, completed: true },
  });
