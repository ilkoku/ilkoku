import "server-only";

import { bookIndexPage as page } from "@/content/admin/book-index";
import { trackedLists } from "@/lib/book-index/lists";
import { getLastRuns, nextReading, readRuns } from "@/server/book-index/collect";
import { db } from "@/server/db";

export const explainProblem = (code: string | null) =>
  page.problems[code as keyof typeof page.problems] ?? page.unknownProblem;

/** Her listenin son okuması, son başarılı okuması ve sıradaki okuma zamanı. */
export async function getTrackedLists() {
  const [lastRuns, goodRuns] = await Promise.all([
    getLastRuns(),
    db().bookIndexFetchRun.groupBy({
      by: ["listId"],
      where: { status: { in: [...readRuns] } },
      _max: { startedAt: true },
    }),
  ]);
  const lastGood = new Map(goodRuns.map(({ listId, _max }) => [listId, _max.startedAt]));

  return trackedLists.map((list) => {
    const last = lastRuns.get(list.code);
    return {
      id: list.code,
      list,
      last: last && { ...last, lastGoodAt: lastGood.get(last.listId) ?? null },
      nextAt: last ? nextReading(last, list.everyMinutes) : null,
    };
  });
}

const waiting = { masterBookId: null, matchStatus: "unmatched" } as const;

export async function getMatchingState() {
  const [books, waitingCount, waitingBooks] = await Promise.all([
    db().bookIndexBook.count(),
    db().bookIndexExternalBook.count({ where: waiting }),
    db().bookIndexExternalBook.findMany({
      where: waiting,
      orderBy: { lastSeenAt: "desc" },
      take: 25,
      select: {
        id: true,
        title: true,
        authorName: true,
        productUrl: true,
        lastSeenAt: true,
        source: { select: { name: true } },
      },
    }),
  ]);
  return { books, waitingCount, waitingBooks };
}
