import "server-only";

import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getIstanbulDayKey } from "@/lib/writer-engagement";

/*
 * "Bugünkü Yazma Hedefi" için günlük başlangıç noktası.
 *
 * Yazarın o gün (Europe/Istanbul) ilk görülen toplam kelime sayısı bir kez
 * kaydedilir: ya panel ilk açıldığında ya da günün ilk bölüm kaydından hemen
 * önce. Bugün yazılan kelime = güncel toplam - başlangıç (en az 0).
 * Tablo raw SQL ile okunur (WriterActiveDay ile aynı desen).
 */

type BaselineRow = {
  startWords: bigint | number | string;
};

function wordCount(value: bigint | number | string | null | undefined) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
}

async function readBaseline(userId: string, dayKey: string) {
  const rows = await prisma.$queryRaw<BaselineRow[]>`
    SELECT startWords
    FROM WriterDailyWordBaseline
    WHERE userId = ${userId}
      AND dayKey = ${dayKey}
    LIMIT 1
  `;

  return rows[0] ? wordCount(rows[0].startWords) : null;
}

async function insertBaseline(userId: string, dayKey: string, startWords: number) {
  await prisma.$executeRaw`
    INSERT INTO WriterDailyWordBaseline (id, userId, dayKey, startWords, createdAt)
    VALUES (${randomUUID()}, ${userId}, ${dayKey}, ${wordCount(startWords)}, CURRENT_TIMESTAMP(3))
    ON DUPLICATE KEY UPDATE userId = VALUES(userId)
  `;
}

/**
 * Bugün için başlangıç yoksa, verilen toplamı (kayıttan önceki toplam)
 * başlangıç olarak yazar. Hata durumunda kaydı bozmaz, yalnızca loglar.
 */
export async function ensureWriterDailyWordBaseline(
  userId: string,
  loadCurrentTotalWords: () => Promise<number>,
) {
  try {
    const dayKey = getIstanbulDayKey();
    if ((await readBaseline(userId, dayKey)) !== null) return;
    await insertBaseline(userId, dayKey, await loadCurrentTotalWords());
  } catch (error) {
    console.error("WRITER_DAILY_WORD_BASELINE_FAILED", error);
  }
}

/** Bugün yazılan kelime sayısı. Okunamazsa 0 döner. */
export async function getWriterWordsWrittenToday(
  userId: string,
  currentTotalWords: number,
) {
  try {
    const dayKey = getIstanbulDayKey();
    let startWords = await readBaseline(userId, dayKey);

    if (startWords === null) {
      await insertBaseline(userId, dayKey, currentTotalWords);
      startWords = await readBaseline(userId, dayKey);
    }

    return Math.max(0, wordCount(currentTotalWords) - (startWords ?? currentTotalWords));
  } catch (error) {
    console.error("WRITER_DAILY_WORDS_READ_FAILED", error);
    return 0;
  }
}
