const dayLength = 24 * 60 * 60 * 1000;

const turkishDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" });

/** Anın Türkiye'deki günü, YYYY-AA-GG. */
export const toDay = (moment: Date) => turkishDay.format(moment);

/** Günün Türkiye'deki başlangıcı. */
export const startOfDay = (day: string) => new Date(`${day}T00:00:00+03:00`);

export const addDays = (moment: Date, count: number) => new Date(moment.getTime() + count * dayLength);

/** İki gün arasındaki kayıtların veritabanı koşulu; verilmeyen uç açıktır, bitiş günü de içindedir. */
export const inDays = (from: string | undefined, to: string | undefined) =>
  from || to
    ? { ...(from ? { gte: startOfDay(from) } : {}), ...(to ? { lt: addDays(startOfDay(to), 1) } : {}) }
    : undefined;

/** Türkiye'deki son bitmiş gün. */
export const lastClosedDay = (now: Date) => toDay(addDays(now, -1));

export type Period = { start: Date; end: Date };

/** `day` gününde başlayan dönem; gün takvimde yoksa ya da dönem henüz bitmediyse boş döner. */
export function closedPeriod(day: string, now: Date, length = 1): Period | null {
  const start = startOfDay(day);
  if (Number.isNaN(start.getTime()) || toDay(start) !== day) return null;
  const end = addDays(start, length);
  return end <= now ? { start, end } : null;
}

/** Bitmiş son haftanın pazartesi günü. */
export function lastClosedWeek(now: Date) {
  const today = startOfDay(toDay(now));
  // Türkiye'deki günün öğlesi dünyanın her yerinde aynı takvim günüdür.
  const daysSinceMonday = (new Date(today.getTime() + dayLength / 2).getUTCDay() + 6) % 7;
  return toDay(addDays(today, -daysSinceMonday - 7));
}
