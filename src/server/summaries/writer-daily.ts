import "server-only";

import { writerSummary as texts, type WriterFigure } from "@/content/summaries";
import type { Prisma } from "@/generated/prisma/client";
import type { Period } from "@/lib/days";
import { longDate } from "@/lib/format";
import { db } from "@/server/db";
import { countedComment } from "@/server/reader/visible";
import { appUrl } from "@/server/mail/letter";

import { deliverSummaries, type Ledger, type Member, type Summary } from "./deliver";

const memberLimit = 500;
const figureNames = Object.keys(texts.figures) as WriterFigure[];

const readsOf = (authorId: string, { start, end }: Period) =>
  ({
    work: { is: { authorId } },
    openedAt: { gte: start, lt: end },
  }) satisfies Prisma.ReadingAccessWhereInput;

async function getFigures(authorId: string, period: Period): Promise<Record<WriterFigure, number>> {
  const during = { gte: period.start, lt: period.end };
  const where = { work: { is: { authorId } }, createdAt: during };
  const reads = readsOf(authorId, period);

  const [views, readers, completions, favorites, comments, editorFavorites, likes, publisherFavorites, follows, shares] =
    await Promise.all([
      db().readingAccess.aggregate({ where: reads, _sum: { viewCount: true } }),
      db().readingAccess.groupBy({ by: ["userId"], where: reads }),
      db().readingProgress.count({ where: { work: { is: { authorId } }, completedAt: during } }),
      db().favorite.count({ where }),
      db().comment.count({ where: { ...where, ...countedComment } }),
      db().editorFavorite.count({ where }),
      db().publisherWorkLike.count({ where }),
      db().publisherWorkFavorite.count({ where }),
      db().publisherAuthorFollow.count({ where: { authorId, createdAt: during } }),
      db().publisherDiscoveryShare.count({
        where: { createdAt: during, OR: [{ authorId }, { work: { is: { authorId } } }] },
      }),
    ]);

  return {
    reads: views._sum.viewCount ?? 0,
    readers: readers.length,
    completions,
    favorites,
    comments,
    editorFavorites,
    publisherLikes: likes,
    publisherFavorites,
    publisherFollows: follows,
    publisherShares: shares,
  };
}

async function getMostRead(authorId: string, period: Period) {
  const query = { where: readsOf(authorId, period), _sum: { viewCount: true }, take: 1 } as const;
  const [[work], [chapter]] = await Promise.all([
    db().readingAccess.groupBy({ by: ["workId"], orderBy: { _sum: { viewCount: "desc" } }, ...query }),
    db().readingAccess.groupBy({ by: ["chapterId"], orderBy: { _sum: { viewCount: "desc" } }, ...query }),
  ]);
  if (!work || !chapter) return [];

  const [{ title }, topChapter] = await Promise.all([
    db().work.findUniqueOrThrow({ where: { id: work.workId }, select: { title: true } }),
    db().chapter.findUniqueOrThrow({
      where: { id: chapter.chapterId },
      select: { title: true, work: { select: { title: true } } },
    }),
  ]);
  const note = (count: number | null) => texts.reads((count ?? 0).toLocaleString("tr-TR"));
  return [
    { title: texts.top.work, text: title, note: note(work._sum.viewCount) },
    {
      title: texts.top.chapter,
      text: `${topChapter.work.title} — ${topChapter.title}`,
      note: note(chapter._sum.viewCount),
    },
  ];
}

async function prepare({ id }: Member, period: Period): Promise<Summary | null> {
  const figures = await getFigures(id, period);
  if (figureNames.every((name) => figures[name] === 0)) return null;

  const day = longDate(period.start);
  const mostRead = await getMostRead(id, period);
  const { action, optOut } = texts;
  return {
    figures,
    letter: {
      template: "writer_daily_summary",
      subject: texts.subject(day),
      title: texts.title(day),
      paragraphs: [texts.text],
      figures: figureNames.map((name) => [texts.figures[name], figures[name].toLocaleString("tr-TR")]),
      highlights: mostRead.length > 0 ? { title: texts.top.title, items: mostRead } : undefined,
      action: { label: action.label, url: appUrl + action.path },
      optOut: { ...optOut, url: appUrl + optOut.path },
    },
  };
}

/** Özet isteyen yazarlara `day` gününün hareketlerini yollar. */
export async function sendWriterSummaries(day: string, period: Period) {
  const writers = await db().user.findMany({
    where: {
      status: "active",
      deletedAt: null,
      emailVerified: { not: null },
      notificationPreference: { is: { dailySummaryEmail: true } },
      works: { some: {} },
    },
    orderBy: { createdAt: "asc" },
    take: memberLimit,
    select: { id: true, email: true, fullName: true },
  });

  const summaryDate = new Date(day);
  const table = db().writerDailySummaryDelivery;
  const ledger: Ledger = {
    open: ({ id, memberId }) =>
      table.createMany({
        data: { id, authorId: memberId, summaryDate, periodStart: period.start, periodEnd: period.end },
        skipDuplicates: true,
      }),
    reopen: async (authorId) => {
      const where = { authorId, summaryDate };
      const { count } = await table.updateMany({
        where: { ...where, status: "failed" },
        data: { status: "pending", failureMessage: null, attemptCount: { increment: 1 } },
      });
      return count === 1 ? (await table.findFirstOrThrow({ where, select: { id: true } })).id : null;
    },
    close: (id, data) => table.update({ where: { id }, data }),
  };
  return deliverSummaries(writers, ledger, (writer) => prepare(writer, period));
}
