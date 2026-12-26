import "server-only";

import { createHash, randomUUID } from "node:crypto";

import { revalidateTag } from "next/cache";

import { sources, trackedLists, type TrackedList } from "@/lib/book-index/lists";
import { simplify } from "@/lib/book-index/simplify";
import { db, isDuplicate, type Transaction } from "@/server/db";

import { listedFields, matchBook, mergeDuplicateBooks } from "./match";
import { bookIndexTag } from "./read";
import { readers } from "./readers";
import { SourceError, type ListedBook } from "./readers/page";

const minute = 60_000;
const retryMinutes = 30;
const leaseKey = "book-index-scheduler";
const leaseMinutes = 20;
/** Bu süreden sonra yeni listeye başlanmaz; kalanlar bir sonraki çalışmada okunur. */
const workMinutes = 4;

export const readRuns = ["success", "no_change"] as const;

/** Tanım dosyasındaki kanalı ve listeyi veritabanına yansıtır. */
async function saveDefinition(list: TrackedList) {
  const { source } = list;
  const sourceData = {
    name: source.name,
    marketCode: source.country,
    countryCode: source.country,
    baseUrl: source.url,
    includeInTurkeyIndex: source.country === "TR",
  };
  const { id: sourceId } = await db().bookIndexSource.upsert({
    where: { code: source.code },
    create: { code: source.code, ...sourceData },
    update: sourceData,
  });

  const listData = {
    title: list.title,
    categoryKey: list.category,
    period: list.period,
    sourceUrl: list.url,
    maxRank: list.maxRank,
    includeInComposite: Boolean(list.composite),
    collectionEveryMinutes: list.everyMinutes,
    active: true,
  };
  return db().bookIndexList.upsert({
    where: { sourceId_code: { sourceId, code: list.code } },
    create: { sourceId, code: list.code, ...listData },
    update: listData,
  });
}

/** Listenin özeti: önceki okumayla aynıysa liste değişmemiştir. */
const fingerprint = (books: ListedBook[]) =>
  createHash("sha256")
    .update(
      JSON.stringify(
        books.map(({ key, rank, title, author = null, publisher = null }) => [key, rank, title, author, publisher]),
      ),
    )
    .digest("hex");

const cut = (value: string, length: number) => value.slice(0, length);

async function saveBook(
  tx: Transaction,
  {
    book,
    sourceId,
    runId,
    currency,
    seenAt,
  }: {
    book: ListedBook;
    sourceId: string;
    runId: string;
    currency: string;
    seenAt: Date;
  },
) {
  const data = {
    sourceExternalId: book.externalId ? cut(book.externalId, 180) : null,
    title: cut(book.title, 300),
    normalizedTitle: cut(simplify(book.title), 300),
    authorName: book.author ? cut(book.author, 220) : null,
    normalizedAuthor: book.author ? cut(simplify(book.author), 220) : null,
    publisherName: book.publisher ? cut(book.publisher, 220) : null,
    isbn13: book.isbn13 ?? null,
    productUrl: book.url,
    imageUrl: book.image && book.image.length <= 1200 ? book.image : null,
    lastSeenAt: seenAt,
  };
  const listed = await tx.bookIndexExternalBook.upsert({
    where: { sourceId_sourceKey: { sourceId, sourceKey: cut(book.key, 255) } },
    create: { sourceId, sourceKey: cut(book.key, 255), firstSeenAt: seenAt, ...data },
    update: data,
    select: listedFields,
  });
  await matchBook(tx, listed, seenAt);
  await tx.bookIndexObservation.create({
    data: {
      fetchRunId: runId,
      externalBookId: listed.id,
      rank: book.rank,
      priceAmount: book.price ?? null,
      currency: book.price === undefined ? null : currency,
      observedAt: seenAt,
    },
  });
}

/** Kitapları bir okuma kaydına bağlayarak saklar. */
async function storeBooks(
  list: TrackedList,
  listRow: { id: string; sourceId: string },
  runId: string,
  books: ListedBook[],
  seenAt: Date,
) {
  const digest = fingerprint(books);
  const previous = await db().bookIndexFetchRun.findFirst({
    where: { listId: listRow.id, id: { not: runId }, status: { in: [...readRuns] } },
    orderBy: { startedAt: "desc" },
    select: { fingerprint: true },
  });
  const status = previous?.fingerprint === digest ? "no_change" : "success";

  await db().$transaction(
    async (tx) => {
      for (const book of books) {
        await saveBook(tx, { book, sourceId: listRow.sourceId, runId, currency: list.source.currency, seenAt });
      }
      await tx.bookIndexFetchRun.update({
        where: { id: runId },
        data: { status, completedAt: new Date(), itemsFound: books.length, itemsStored: books.length, fingerprint: digest },
      });
    },
    { timeout: 2 * minute },
  );
  return status;
}

/** Bir listeyi satış kanalından okur ve saklar; okunamazsa nedenini kaydedip hatayı yukarı bırakır. */
export async function collectList(list: TrackedList) {
  const listRow = await saveDefinition(list);
  const seenAt = new Date();
  const { id: runId } = await db().bookIndexFetchRun.create({ data: { listId: listRow.id, startedAt: seenAt } });

  try {
    const books = await readers[list.code](list.url);
    if (books.some((book) => book.rank > list.maxRank))
      throw new SourceError("sira_bozuk", `${list.maxRank}. sıradan sonrası var`);
    const status = await storeBooks(list, listRow, runId, books, seenAt);
    revalidateTag(bookIndexTag, "max");
    return { status, books: books.length };
  } catch (error) {
    const known = error instanceof SourceError;
    await db().bookIndexFetchRun.update({
      where: { id: runId },
      data: {
        status: "failed",
        completedAt: new Date(),
        errorCode: known ? error.problem : "beklenmeyen",
        errorMessage: known ? error.detail.slice(0, 1000) : String(error).slice(0, 1000),
      },
    });
    throw error;
  }
}

/** Okunan liste kendi aralığı dolunca, okunamayan liste yarım saat sonra yeniden denenir. */
export function nextReading(run: { startedAt: Date; status: string }, everyMinutes: number) {
  const wait = run.status === "success" || run.status === "no_change" ? everyMinutes : Math.min(everyMinutes, retryMinutes);
  return new Date(run.startedAt.getTime() + wait * minute);
}

/** Listelerin son okumaları, liste koduna göre. */
export async function getLastRuns() {
  const lists = await db().bookIndexList.findMany({
    select: {
      code: true,
      fetchRuns: { orderBy: { startedAt: "desc" }, take: 1 },
    },
  });
  return new Map(lists.flatMap(({ code, fetchRuns }) => fetchRuns.map((run) => [code, run])));
}

/** Aynı anda tek toplayıcı çalışsın diye alınan süreli kilit. */
async function takeLease(now: Date) {
  const token = randomUUID();
  const lockedUntil = new Date(now.getTime() + leaseMinutes * minute);
  const renewed = await db().bookIndexSchedulerLease.updateMany({
    where: { leaseKey, lockedUntil: { lte: now } },
    data: { token, lockedUntil },
  });
  if (renewed.count === 1) return token;

  try {
    await db().bookIndexSchedulerLease.create({ data: { leaseKey, token, lockedUntil } });
    return token;
  } catch (error) {
    if (isDuplicate(error)) return null;
    throw error;
  }
}

/** Vakti gelmiş listeleri okur. Bir listenin okunamaması ötekileri durdurmaz. */
export async function collectDueLists(now = new Date()) {
  const token = await takeLease(now);
  if (!token) return null;

  const counts = { due: 0, changed: 0, unchanged: 0, failed: 0, postponed: 0, merged: 0 };
  try {
    const lastRuns = await getLastRuns();
    const due = trackedLists.filter((list) => {
      const last = lastRuns.get(list.code);
      return !last || nextReading(last, list.everyMinutes) <= now;
    });
    counts.due = due.length;

    for (const [index, list] of due.entries()) {
      if (Date.now() - now.getTime() > workMinutes * minute) {
        counts.postponed = due.length - index;
        break;
      }
      try {
        const { status } = await collectList(list);
        counts[status === "no_change" ? "unchanged" : "changed"] += 1;
      } catch (error) {
        if (!(error instanceof SourceError)) console.error(`Kitap listesi saklanamadı (${list.code}):`, error);
        counts.failed += 1;
      }
    }
    counts.merged = await mergeDuplicateBooks();
    return { sources: sources.length, ...counts };
  } finally {
    await db().bookIndexSchedulerLease.deleteMany({ where: { leaseKey, token } });
  }
}
