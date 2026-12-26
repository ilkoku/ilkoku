import "server-only";

import { toDay } from "@/lib/days";
import { countWords } from "@/lib/words";
import { siteText } from "@/server/content/texts";
import { db, type Transaction } from "@/server/db";

/** İstanbul'daki gün, ör. 2026-12-24. */
const today = () => toDay(new Date());

/** Arşivde olmayan eserlerin toplam kelimesi; içindekiler gibi hazır sayfalar sayılmaz. */
export async function countActiveWords(userId: string): Promise<number> {
  const work = { is: { authorId: userId, status: { not: "archived" as const } } };
  const [chapters, pages] = await Promise.all([
    db().chapter.findMany({ where: { work, status: { not: "archived" } }, select: { content: true } }),
    db().bookStructureItem.findMany({ where: { work, chapterId: null, isAutomatic: false }, select: { content: true } }),
  ]);
  return [...chapters, ...pages].reduce((total, { content }) => total + countWords(content ?? ""), 0);
}

/** Günün ilk kaydından ÖNCE çağrılır: bugün yazılanlar bu toplamın üstüne eklenenlerdir. */
export async function startWritingDay(userId: string) {
  const day = { userId, dayKey: today() };
  const started = await db().writerDailyWordBaseline.findUnique({ where: { userId_dayKey: day }, select: { id: true } });
  if (started) return;
  await db().writerDailyWordBaseline.createMany({
    data: { ...day, startWords: await countActiveWords(userId) },
    skipDuplicates: true,
  });
}

/** Hazır sayfayla gelen ya da çöpe giden kelimeler yazılmış sayılmaz; günün başlangıcı onlarla birlikte kayar. */
export async function shiftWritingDay(transaction: Transaction, userId: string, words: number) {
  if (words === 0) return;
  await transaction.writerDailyWordBaseline.updateMany({
    where: { userId, dayKey: today() },
    data: { startWords: { increment: words } },
  });
}

export async function getWordsToday(userId: string): Promise<number> {
  await startWritingDay(userId);
  const [{ startWords }, words] = await Promise.all([
    db().writerDailyWordBaseline.findUniqueOrThrow({ where: { userId_dayKey: { userId, dayKey: today() } } }),
    countActiveWords(userId),
  ]);
  return Math.max(0, words - startWords);
}

export const countWritingDays = (userId: string): Promise<number> => db().writerActiveDay.count({ where: { userId } });

/** Yazı masası açılınca bugünü yazma günlerine ekler ve toplam gün sayısını döndürür. */
export async function addWritingDay(userId: string): Promise<number> {
  await db().writerActiveDay.createMany({ data: { userId, dayKey: today() }, skipDuplicates: true });
  return countWritingDays(userId);
}

export async function getMotivation(writingDays: number): Promise<string> {
  const { motivations } = await siteText("motivations");
  return motivations[Math.min(Math.max(writingDays, 1), motivations.length) - 1];
}
