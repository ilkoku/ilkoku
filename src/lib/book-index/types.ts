/** Satış kanallarından alınan listelerin son hâli; henüz liste okunmadıysa `observedAt` boştur. */
export type Snapshot<Row> = { observedAt: string | null; rows: Row[] };

export type Book = { title: string; author?: string };

/** `move`: önceki listeye göre kaç sıra çıktığı (+) veya indiği (-); değişmediyse yazılmaz. */
export type RankSource = { name: string; move?: number | "new" };

/** Aynı kitap aynı sırada birkaç kanalda ise kanallar tek satırda birleşir. */
export type RankRow = Book & { rank: number; sources: RankSource[] };

export type WorldRow = Book & { rank: number; source: string; period: string; url?: string };

export type NewRelease = Book & { publisher?: string; sources: { name: string; position: number }[] };

export type InsightFilters = { search?: string; source?: string };

export type InsightRow = Book & { evidence: string[]; result: string; detail: string };

export type InsightReport = {
  rows: InsightRow[];
  summary: { label: string; value: string }[];
};
