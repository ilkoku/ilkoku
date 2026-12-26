import { shortDate } from "@/lib/format";
import { byName, containsText } from "@/lib/search-text";

import { countOperators, minimumOperators } from "./lists";
import type { Book, InsightFilters, InsightReport, InsightRow, Snapshot } from "./types";

type ComparedBook = Book & { id: string; rank: number; previousRank?: number };

/** Bir kanalın listesi, kitapların bir önceki okumadaki sıralarıyla. */
export type ListReading = {
  sourceCode: string;
  sourceName: string;
  /** Karşılaştırılacak önceki okuma var mı. */
  comparable: boolean;
  books: ComparedBook[];
};

export type LongSeller = Book & {
  firstSeen: string;
  lastSeen: string;
  sources: { code: string; name: string }[];
  observations: number;
};

const longestList = 50;

const sum = <Row>(rows: Row[], pick: (row: Row) => number) => rows.reduce((total, row) => total + pick(row), 0);
const lowest = <Row>(rows: Row[], pick: (row: Row) => number) => Math.min(...rows.map(pick));

const emptySummary = [
  { label: "Kayıt", value: "0" },
  { label: "Kanıt", value: "Veri bekleniyor" },
  { label: "Durum", value: "Yayınlanmaz" },
];

type Listed = Book & { sources: { name: string }[] };

type Insight<Data, Row> = {
  /** Analizin kitapları, en dikkat çekeni başta. */
  select: (data: Data[]) => Row[];
  describe: (row: Row) => Omit<InsightRow, keyof Book>;
  summarize: (rows: Row[]) => InsightReport["summary"];
};

/** Ham veriyi süzülebilir bir analize çevirir; her analiz yalnız kendi satırını ve özetini anlatır. */
const insight =
  <Data, Row extends Listed>({ select, describe, summarize }: Insight<Data, Row>) =>
  ({ observedAt, rows: data }: Snapshot<Data>) => {
    const rows = select(data).slice(0, longestList);
    const sources = new Set(rows.flatMap((row) => row.sources.map((source) => source.name)));

    return {
      observedAt,
      /** Süzgeçte seçilebilen satış kanalları. */
      sources: [...sources].sort(byName),
      report({ search, source }: InsightFilters): InsightReport {
        const found = rows
          .filter((row) => containsText(search, row.title, row.author))
          .filter((row) => !source || row.sources.some(({ name }) => name === source));

        return {
          rows: found.map((row) => ({ title: row.title, author: row.author, ...describe(row) })),
          summary: found.length > 0 ? summarize(found) : emptySummary,
        };
      },
    };
  };

type Place = { code: string; name: string; rank: number; previousRank?: number; comparable: boolean };

/** Kitapları kanallardan toplar: her kitap, göründüğü yerlerle birlikte. */
function groupByBook(lists: ListReading[]) {
  const books = new Map<string, Book & { places: Place[] }>();
  for (const { sourceCode: code, sourceName: name, comparable, books: listed } of lists) {
    for (const { id, title, author, rank, previousRank } of listed) {
      const book = books.get(id) ?? { title, author, places: [] };
      book.places.push({ code, name, rank, previousRank, comparable });
      books.set(id, book);
    }
  }
  return [...books.values()];
}

const bestRank = (row: { sources: { rank: number }[] }) => lowest(row.sources, (source) => source.rank);
const gain = (row: { sources: { from: number; to: number }[] }) => sum(row.sources, ({ from, to }) => from - to);
const byTitle = (a: Book, b: Book) => byName(a.title, b.title);

export const insightReaders = {
  newEntries: insight({
    select: (lists: ListReading[]) =>
      groupByBook(lists)
        .map(({ places, ...book }) => ({
          ...book,
          sources: places
            .filter((place) => place.comparable && place.previousRank === undefined)
            .sort((a, b) => a.rank - b.rank),
          listCount: places.length,
        }))
        .filter(({ sources }) => sources.length > 0)
        .sort(
          (a, b) =>
            b.sources.length - a.sources.length || bestRank(a) - bestRank(b) || b.listCount - a.listCount || byTitle(a, b),
        ),
    describe: (row) => ({
      evidence: row.sources.map(({ name, rank }) => `${name} · #${rank} · yeni giriş`),
      result: `${row.sources.length} kitap satış kanalına yeni girdi`,
      detail: `Toplam ${row.listCount} kitap satış kanalında yer alıyor · en yüksek yeni giriş sırası #${bestRank(row)}`,
    }),
    summarize: (rows) => [
      { label: "Yeni giren kitap", value: `${rows.length}` },
      { label: "Yeni giriş yapılan kitap satış kanalı", value: `${sum(rows, (row) => row.sources.length)}` },
      { label: "En yüksek yeni giriş sırası", value: `#${lowest(rows, bestRank)}` },
    ],
  }),
  risers: insight({
    select: (lists: ListReading[]) =>
      groupByBook(lists)
        .map(({ places, ...book }) => ({
          ...book,
          sources: places
            .flatMap(({ name, rank, previousRank = 0 }) =>
              previousRank > rank ? [{ name, from: previousRank, to: rank }] : [],
            )
            .sort((a, b) => b.from - b.to - (a.from - a.to) || a.to - b.to),
          bestRank: lowest(places, (place) => place.rank),
        }))
        .filter(({ sources }) => sources.length > 0)
        .sort(
          (a, b) => b.sources.length - a.sources.length || gain(b) - gain(a) || a.bestRank - b.bestRank || byTitle(a, b),
        ),
    describe: (row) => ({
      evidence: row.sources.map(({ name, from, to }) => `${name} · #${from} → #${to} · +${from - to}`),
      result: `+${gain(row)} sıra`,
      detail: `${row.sources.length} kitap satış kanalında yükseldi · tüm güncel kitap satış kanallarındaki en iyi sıra #${row.bestRank}`,
    }),
    summarize: (rows) => [
      { label: "Yükselen kitap", value: `${rows.length}` },
      { label: "Toplam sıra kazanımı", value: `+${sum(rows, gain)}` },
      { label: "Liste yükselişi", value: `${sum(rows, (row) => row.sources.length)}` },
    ],
  }),
  everywhere: insight({
    select: (lists: ListReading[]) =>
      groupByBook(lists)
        .map(({ places, ...book }) => ({
          ...book,
          sources: places.sort((a, b) => a.rank - b.rank),
          sellerCount: countOperators(places.map(({ code }) => code)),
        }))
        .filter(({ sellerCount }) => sellerCount >= minimumOperators)
        .sort((a, b) => b.sellerCount - a.sellerCount || bestRank(a) - bestRank(b) || byTitle(a, b)),
    describe: (row) => ({
      evidence: row.sources.map(({ name, rank }) => `${name} · #${rank}`),
      result: `${row.sellerCount} kitap satış kanalı`,
      detail: `en iyi sıra #${bestRank(row)}`,
    }),
    summarize: (rows) => [
      { label: "Birden fazla kitap satış kanalında", value: `${rows.length}` },
      { label: "En geniş görünürlük", value: `${Math.max(...rows.map((row) => row.sellerCount))} kitap satış kanalı` },
      { label: "En iyi sıra", value: `#${lowest(rows, bestRank)}` },
    ],
  }),
  longSellers: insight({
    select: (books: LongSeller[]) =>
      books
        .map((book) => ({
          ...book,
          days: Math.floor((Date.parse(book.lastSeen) - Date.parse(book.firstSeen)) / 86_400_000),
          sellerCount: countOperators(book.sources.map(({ code }) => code)),
        }))
        .sort(
          (a, b) => b.days - a.days || b.sellerCount - a.sellerCount || b.observations - a.observations || byTitle(a, b),
        ),
    describe: (row) => ({
      evidence: [
        `İlk: ${shortDate(row.firstSeen)}`,
        `Son: ${shortDate(row.lastSeen)}`,
        ...row.sources.map(({ name }) => name),
      ],
      result: `${row.days} gün`,
      detail: `${row.sellerCount} kitap satış kanalı · ${row.observations} gözlem`,
    }),
    summarize: (rows) => [
      { label: "Tarihsel gözlemli kitap", value: `${rows.length}` },
      { label: "En uzun gözlem aralığı", value: `${Math.max(...rows.map((row) => row.days))} gün` },
      { label: "Toplam gözlem", value: `${sum(rows, (row) => row.observations)}` },
    ],
  }),
};

export type InsightName = keyof typeof insightReaders;
