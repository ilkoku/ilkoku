import "server-only";

import { unstable_cache } from "next/cache";

import { emptySnapshot, type NewRelease, type RankRow, type Snapshot, type WorldRow } from "@/lib/book-index";
import { insightReaders, type InsightName, type ListReading } from "@/lib/book-index/insights";
import { findList, periodNames, trackedLists, type TrackedList } from "@/lib/book-index/lists";
import { simplify } from "@/lib/book-index/simplify";
import turkishMeanings from "@/lib/book-index/turkish-meanings.json";
import { byName } from "@/lib/search-text";
import { hasDatabase } from "@/server/database-address";
import { db } from "@/server/db";

export const bookIndexTag = "kitap-endeksi";

/** Sonuç beş dakika saklanır; yeni liste okununca hemen tazelenir. Veritabanı yoksa liste boştur. */
function cached<Row>(name: string, read: () => Promise<Snapshot<Row>>): () => Promise<Snapshot<Row>> {
  const readOnce = unstable_cache(read, ["kitap-endeksi", name], { revalidate: 300, tags: [bookIndexTag] });
  return async () => (hasDatabase() ? readOnce() : emptySnapshot);
}

type Reading = {
  startedAt: Date;
  observations: {
    rank: number;
    externalBook: {
      id: string;
      title: string;
      authorName: string | null;
      publisherName: string | null;
      productUrl: string;
      masterBook: { id: string; title: string; authorName: string | null; publisherName: string | null } | null;
    };
  }[];
};

type ReadList = { list: TrackedList; last: Reading; previous?: Reading };

/** Listelerin son okumaları; hiç okunmamış liste sonuçta yer almaz. */
async function getReadings(lists: TrackedList[], take: 1 | 2): Promise<ReadList[]> {
  const rows = await db().bookIndexList.findMany({
    where: { active: true, code: { in: lists.map(({ code }) => code) }, source: { status: "active" } },
    select: {
      code: true,
      fetchRuns: {
        where: { status: { in: ["success", "no_change"] } },
        orderBy: { startedAt: "desc" },
        take,
        select: {
          startedAt: true,
          observations: {
            orderBy: { rank: "asc" },
            select: {
              rank: true,
              externalBook: {
                select: {
                  id: true,
                  title: true,
                  authorName: true,
                  publisherName: true,
                  productUrl: true,
                  masterBook: { select: { id: true, title: true, authorName: true, publisherName: true } },
                },
              },
            },
          },
        },
      },
    },
  });
  const byCode = new Map(rows.map(({ code, fetchRuns }) => [code, fetchRuns]));
  return lists.flatMap((list) => {
    const [last, previous] = byCode.get(list.code) ?? [];
    return last ? [{ list, last, previous }] : [];
  });
}

const latest = (readings: ReadList[]) =>
  readings.length > 0 ? new Date(Math.max(...readings.map(({ last }) => last.startedAt.getTime()))).toISOString() : null;

const onPage = (page: TrackedList["page"]) => trackedLists.filter((list) => list.page === page);

type ListedBook = Reading["observations"][number]["externalBook"];

/** Kanallar arasında aynı kitabı tanıtan anahtar ve ortak kitabın bilgisi. */
const identity = (book: ListedBook) => book.masterBook?.id ?? book.id;
const titleOf = (book: ListedBook) => book.masterBook?.title ?? book.title;
const authorOf = (book: ListedBook) => book.masterBook?.authorName ?? book.authorName ?? undefined;
const publisherOf = (book: ListedBook) => book.masterBook?.publisherName ?? book.publisherName ?? undefined;

/** Kitabın listedeki en iyi sırası. */
function bestRanks(reading?: Reading) {
  const ranks = new Map<string, number>();
  for (const { rank, externalBook } of reading?.observations ?? []) {
    const key = identity(externalBook);
    if (!ranks.has(key)) ranks.set(key, rank);
  }
  return ranks;
}

const getTurkeyRows = cached<RankRow>("turkiye", async () => {
  const readings = await getReadings(onPage("turkey"), 2);
  const rows = new Map<string, RankRow>();

  for (const { list, last, previous } of readings) {
    const before = bestRanks(previous);
    for (const { rank, externalBook } of last.observations) {
      const key = `${rank}|${identity(externalBook)}`;
      const row = rows.get(key) ?? { rank, title: titleOf(externalBook), author: authorOf(externalBook), sources: [] };
      const rankBefore = before.get(identity(externalBook));
      const move = rankBefore === undefined ? ("new" as const) : rankBefore - rank;
      row.sources.push({ name: list.source.name, ...(previous && move !== 0 && { move }) });
      rows.set(key, row);
    }
  }

  const sourceNames = (row: RankRow) => row.sources.map(({ name }) => name).join("|");
  return {
    observedAt: latest(readings),
    rows: [...rows.values()]
      .map((row) => ({ ...row, sources: row.sources.sort((a, b) => byName(a.name, b.name)) }))
      .sort((a, b) => a.rank - b.rank || byName(a.title, b.title) || byName(sourceNames(a), sourceNames(b)))
      .slice(0, 2000),
  };
});

export async function getTurkeyRanking(maxRank = Infinity): Promise<Snapshot<RankRow>> {
  const { observedAt, rows } = await getTurkeyRows();
  return { observedAt, rows: rows.filter((row) => row.rank <= maxRank) };
}

const meanings = new Map(Object.entries(turkishMeanings).map(([title, meaning]) => [simplify(title), meaning]));

/** Yabancı kitapların Türkiye'de yayımlandığı adlar. */
async function getTurkishTitles(readings: ReadList[]) {
  const ids = readings.flatMap(({ last }) =>
    last.observations.flatMap(({ externalBook }) => externalBook.masterBook?.id ?? []),
  );
  const books = await db().bookIndexExternalBook.findMany({
    where: { masterBookId: { in: [...new Set(ids)] }, source: { countryCode: "TR" } },
    orderBy: { lastSeenAt: "asc" },
    select: { masterBookId: true, title: true },
  });
  return new Map(books.map(({ masterBookId, title }) => [masterBookId, title]));
}

export const getWorldRanking = cached<WorldRow>("dunya", async () => {
  const readings = await getReadings(onPage("world"), 1);
  const turkishTitles = await getTurkishTitles(readings);

  return {
    observedAt: latest(readings),
    rows: readings
      .flatMap(({ list, last }) =>
        last.observations.map(({ rank, externalBook }): WorldRow => {
          const published = turkishTitles.get(externalBook.masterBook?.id ?? null);
          const original = simplify(externalBook.title);
          const turkish = published && simplify(published) !== original ? published : meanings.get(original);
          return {
            rank,
            title: turkish ? `${externalBook.title} (${turkish})` : externalBook.title,
            author: externalBook.authorName ?? undefined,
            source: list.source.name,
            period: periodNames[list.period],
            url: externalBook.productUrl,
          };
        }),
      )
      .sort((a, b) => a.rank - b.rank),
  };
});

export const getNewReleases = cached<NewRelease>("yeni-cikanlar", async () => {
  const readings = await getReadings(onPage("newReleases"), 1);
  const books = new Map<string, NewRelease>();

  for (const { list, last } of readings) {
    for (const { rank, externalBook } of last.observations) {
      const key = identity(externalBook);
      const book = books.get(key) ?? {
        title: titleOf(externalBook),
        author: authorOf(externalBook),
        publisher: publisherOf(externalBook),
        sources: [],
      };
      if (!book.sources.some(({ name }) => name === list.source.name)) {
        book.sources.push({ name: list.source.name, position: rank });
      }
      books.set(key, book);
    }
  }

  return {
    observedAt: latest(readings),
    rows: [...books.values()]
      .map((book) => ({ ...book, sources: book.sources.sort((a, b) => a.position - b.position || byName(a.name, b.name)) }))
      .sort(
        (a, b) =>
          a.sources[0].position - b.sources[0].position ||
          byName(a.sources[0].name, b.sources[0].name) ||
          byName(a.title, b.title),
      )
      .slice(0, 500),
  };
});

const compositeLists = trackedLists.filter(({ composite }) => composite);

/** Karşılaştırmalı analizlerin ham verisi: kitabın her kanaldaki şimdiki ve önceki sırası. */
const getComparedLists = cached<ListReading>("karsilastirma", async () => {
  const readings = await getReadings(compositeLists, 2);
  return {
    observedAt: latest(readings),
    rows: readings.map(({ list, last, previous }) => {
      const before = bestRanks(previous);
      const seen = new Set<string>();
      return {
        sourceCode: list.source.code,
        sourceName: list.source.name,
        comparable: Boolean(previous),
        books: last.observations.flatMap(({ rank, externalBook }) => {
          const { masterBook } = externalBook;
          if (!masterBook || seen.has(masterBook.id)) return [];
          seen.add(masterBook.id);
          return [
            {
              id: masterBook.id,
              title: masterBook.title,
              author: masterBook.authorName ?? undefined,
              rank,
              previousRank: before.get(masterBook.id),
            },
          ];
        }),
      };
    }),
  };
});

type HistoryRow = {
  id: string;
  title: string;
  author: string | null;
  first: Date;
  last: Date;
  lists: string;
  observations: bigint;
};

/** Kitapların ilk ve son görüldüğü günler; en uzun süredir görünenler. */
const getLongestSeen = cached("uzun-soluklu", async () => {
  const [observedAt, rows] = await Promise.all([
    getReadings(compositeLists, 1).then(latest),
    db().$queryRaw<HistoryRow[]>`
      SELECT book.id, book.title, book.authorName AS author, history.first, history.last, history.lists, history.observations
      FROM (
        SELECT external.masterBookId,
          MIN(observation.observedAt) AS first,
          MAX(observation.observedAt) AS last,
          GROUP_CONCAT(DISTINCT list.code) AS lists,
          COUNT(*) AS observations
        FROM BookIndexObservation observation
        JOIN BookIndexExternalBook external ON external.id = observation.externalBookId
        JOIN BookIndexFetchRun run ON run.id = observation.fetchRunId AND run.status IN ('success', 'no_change')
        JOIN BookIndexList list ON list.id = run.listId AND list.includeInComposite = 1 AND list.active = 1
        WHERE external.masterBookId IS NOT NULL
        GROUP BY external.masterBookId
        ORDER BY DATEDIFF(MAX(observation.observedAt), MIN(observation.observedAt)) DESC, COUNT(*) DESC
        LIMIT 500
      ) history
      JOIN BookIndexBook book ON book.id = history.masterBookId`,
  ]);
  return {
    observedAt,
    rows: rows.map((row) => ({
      title: row.title,
      author: row.author ?? undefined,
      firstSeen: row.first.toISOString(),
      lastSeen: row.last.toISOString(),
      sources: row.lists.split(",").flatMap((code) => findList(code)?.source ?? []),
      observations: Number(row.observations),
    })),
  };
});

/** Bir analizin süzülmeye hazır hâli. */
export async function getInsight(name: InsightName) {
  if (name === "longSellers") return insightReaders.longSellers(await getLongestSeen());
  return insightReaders[name](await getComparedLists());
}
