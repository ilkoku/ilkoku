import { randomUUID } from "node:crypto";

import type { PrismaClient } from "../../src/generated/prisma/client";
import type { NewRelease, RankRow, Snapshot, WorldRow } from "../../src/lib/book-index";
import { sources, trackedLists, type TrackedList } from "../../src/lib/book-index/lists";
import { simplify } from "../../src/lib/book-index/simplify";

import newReleases from "./kitap-endeksi/new-releases.json";
import turkey from "./kitap-endeksi/turkey.json";
import world from "./kitap-endeksi/world.json";

/*
 * Kitap Endeksi'nin başlangıç verisi: canlı sitenin 24 Aralık 2026'da gösterdiği listeler.
 * "3 sıra yükseldi" bilgisinden bir önceki okuma da kurulur; daha eski geçmiş bu kopyada yoktur.
 */

type Entry = {
  list: TrackedList;
  rank: number;
  previousRank?: number;
  title: string;
  author?: string;
  publisher?: string;
  url?: string;
};

const dayBefore = (time: string) => new Date(Date.parse(time) - 86_400_000);

const listOf = (page: TrackedList["page"], sourceName: string) => {
  const list = trackedLists.find((candidate) => candidate.page === page && candidate.source.name === sourceName);
  if (!list) throw new Error(`Bilinmeyen satış kanalı: ${sourceName}`);
  return list;
};

const entriesOf = {
  turkey: (turkey as Snapshot<RankRow>).rows.flatMap(({ rank, title, author, sources: places }) =>
    places.map(
      ({ name, move }): Entry => ({
        list: listOf("turkey", name),
        rank,
        previousRank: move === "new" ? undefined : rank + (move ?? 0),
        title,
        author,
      }),
    ),
  ),
  world: (world as Snapshot<WorldRow>).rows.map(
    ({ rank, title, author, source, url }): Entry => ({ list: listOf("world", source), rank, title, author, url }),
  ),
  newReleases: (newReleases as Snapshot<NewRelease>).rows.flatMap(({ title, author, publisher, sources: places }) =>
    places.map(
      ({ name, position }): Entry => ({ list: listOf("newReleases", name), rank: position, title, author, publisher }),
    ),
  ),
};

const bookKey = ({ title, author }: Entry) => `${simplify(title)}|${simplify(author ?? "")}`;

export async function addBookIndex(database: PrismaClient) {
  if ((await database.bookIndexFetchRun.count()) > 0) return false;

  const sourceIds = new Map(sources.map(({ code }) => [code, randomUUID()]));
  await database.bookIndexSource.createMany({
    data: sources.map(({ code, name, country, url }) => ({
      id: sourceIds.get(code),
      code,
      name,
      marketCode: country,
      countryCode: country,
      baseUrl: url,
      includeInTurkeyIndex: country === "TR",
    })),
  });
  const listIds = new Map(trackedLists.map(({ code }) => [code, randomUUID()]));
  await database.bookIndexList.createMany({
    data: trackedLists.map((list) => ({
      id: listIds.get(list.code),
      sourceId: sourceIds.get(list.source.code)!,
      code: list.code,
      title: list.title,
      categoryKey: list.category,
      period: list.period,
      sourceUrl: list.url,
      maxRank: list.maxRank,
      includeInComposite: Boolean(list.composite),
      collectionEveryMinutes: list.everyMinutes,
    })),
  });

  const everyEntry = Object.values(entriesOf).flat();
  /* Yazarı bilinmeyen kitap başka kanallardakiyle karıştırılmasın diye bağlanmaz. */
  const books = new Map(
    everyEntry.filter(({ author }) => author).map((entry) => [bookKey(entry), { id: randomUUID(), entry }]),
  );
  await database.bookIndexBook.createMany({
    data: [...books.values()].map(({ id, entry }) => ({
      id,
      slug: `ornek-${id}`,
      title: entry.title,
      normalizedTitle: simplify(entry.title),
      authorName: entry.author,
      normalizedAuthor: simplify(entry.author ?? ""),
      publisherName: entry.publisher,
    })),
  });

  const listed = new Map(
    everyEntry.map((entry) => [`${entry.list.source.code}|${bookKey(entry)}`, { id: randomUUID(), entry }]),
  );
  await database.bookIndexExternalBook.createMany({
    data: [...listed.values()].map(({ id, entry }) => ({
      id,
      sourceId: sourceIds.get(entry.list.source.code)!,
      sourceKey: `ornek-${id}`,
      title: entry.title,
      normalizedTitle: simplify(entry.title),
      authorName: entry.author,
      normalizedAuthor: entry.author && simplify(entry.author),
      publisherName: entry.publisher,
      productUrl: entry.url ?? entry.list.source.url,
      masterBookId: books.get(bookKey(entry))?.id,
      matchStatus: entry.author ? ("auto_matched" as const) : ("unmatched" as const),
    })),
  });

  /** Bir okumayı kaydeder; aynı kitap listede iki kez geçiyorsa ilk sırası alınır. */
  async function addRuns(entries: Entry[], startedAt: Date, rankOf: (entry: Entry) => number | undefined) {
    for (const [code, listEntries] of Map.groupBy(entries, ({ list }) => list.code)) {
      const ranks = new Map<string, number>();
      for (const entry of listEntries) {
        const id = listed.get(`${entry.list.source.code}|${bookKey(entry)}`)!.id;
        const rank = rankOf(entry);
        if (rank !== undefined && !ranks.has(id)) ranks.set(id, rank);
      }
      const fetchRunId = randomUUID();
      await database.bookIndexFetchRun.create({
        data: {
          id: fetchRunId,
          listId: listIds.get(code)!,
          status: "success",
          startedAt,
          completedAt: startedAt,
          itemsFound: ranks.size,
          itemsStored: ranks.size,
        },
      });
      await database.bookIndexObservation.createMany({
        data: [...ranks].map(([externalBookId, rank]) => ({ fetchRunId, externalBookId, rank, observedAt: startedAt })),
      });
    }
  }

  await addRuns(entriesOf.turkey, dayBefore(turkey.observedAt), ({ previousRank }) => previousRank);
  await addRuns(entriesOf.turkey, new Date(turkey.observedAt), ({ rank }) => rank);
  await addRuns(entriesOf.world, new Date(world.observedAt), ({ rank }) => rank);
  await addRuns(entriesOf.newReleases, new Date(newReleases.observedAt), ({ rank }) => rank);
  return true;
}
