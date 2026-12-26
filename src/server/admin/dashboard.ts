import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { startOfDay } from "@/lib/days";
import { db } from "@/server/db";
import { authorName } from "@/server/reader/visible";

import { actionLabel, readMetadata } from "./audit-label";

const dayMs = 24 * 60 * 60 * 1000;
const dayFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul", dateStyle: "short" });
const dayKey = (date: Date) => dayFormat.format(date);

/** Grafikteki seriler: hangi tablonun hangi tarihi sayılıyor. */
const series = {
  users: Prisma.sql`SELECT createdAt AS happenedAt, id AS item FROM User WHERE deletedAt IS NULL`,
  works: Prisma.sql`SELECT createdAt AS happenedAt, id AS item FROM Work`,
  comments: Prisma.sql`SELECT createdAt AS happenedAt, id AS item FROM Comment WHERE deletedAt IS NULL`,
  reviews: Prisma.sql`SELECT completedAt AS happenedAt, id AS item FROM EditorReviewAssignment`,
  readers: Prisma.sql`SELECT lastReadAt AS happenedAt, userId AS item FROM ReadingProgress`,
};
export type SeriesName = keyof typeof series;
export type TrendDay = { day: Date } & Record<SeriesName, number>;

async function countByDay(name: SeriesName, since: Date) {
  const rows = await db().$queryRaw<{ day: string; total: bigint }[]>`
    SELECT DATE_FORMAT(DATE_ADD(happenedAt, INTERVAL 3 HOUR), '%Y-%m-%d') AS day, COUNT(DISTINCT item) AS total
    FROM (${series[name]}) AS events
    WHERE happenedAt >= ${since}
    GROUP BY day`;
  return new Map(rows.map(({ day, total }) => [day, Number(total)]));
}

/** Son yedi günün, bugün dahil, günlük sayıları. */
async function getTrend(today: Date): Promise<TrendDay[]> {
  const days = Array.from({ length: 7 }, (_, index) => new Date(today.getTime() - (6 - index) * dayMs));
  const [users, works, comments, reviews, readers] = await Promise.all(
    (["users", "works", "comments", "reviews", "readers"] as const).map((name) => countByDay(name, days[0])),
  );
  const on = (counts: Map<string, number>, day: Date) => counts.get(dayKey(day)) ?? 0;
  return days.map((day) => ({
    day,
    users: on(users, day),
    works: on(works, day),
    comments: on(comments, day),
    reviews: on(reviews, day),
    readers: on(readers, day),
  }));
}

async function countSince(gte: Date) {
  const since = { gte };
  const [users, works, published, comments, reviews, submissions] = await Promise.all([
    db().user.count({ where: { createdAt: since, deletedAt: null } }),
    db().work.count({ where: { createdAt: since } }),
    db().work.count({ where: { publishedAt: since } }),
    db().comment.count({ where: { createdAt: since, deletedAt: null } }),
    db().editorReviewAssignment.count({ where: { completedAt: since } }),
    db().publisherSubmission.count({ where: { submittedAt: since } }),
  ]);
  return { users, works, published, comments, reviews, submissions };
}

async function countToday(today: Date) {
  const since = { gte: today };
  const reading = { where: { lastReadAt: since } };
  const [counts, archived, startedReviews, readers, readWorks] = await Promise.all([
    countSince(today),
    db().work.count({ where: { archivedAt: since } }),
    db().editorReviewAssignment.count({ where: { startedAt: since } }),
    db().readingProgress.groupBy({ by: ["userId"], ...reading }),
    db().readingProgress.groupBy({ by: ["workId"], ...reading }),
  ]);
  return { ...counts, archived, startedReviews, readers: readers.length, readWorks: readWorks.length };
}

async function getLatestActivity() {
  const entries = await db().auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 8,
    include: { actor: { select: { displayName: true, fullName: true, publicId: true } } },
  });
  return entries.map(({ id, action, metadata, createdAt, actor }) => ({
    id,
    createdAt,
    label: actionLabel(action, readMetadata(metadata)),
    actor: actor && `${authorName(actor)} · ${actor.publicId}`,
  }));
}

export async function getDashboard() {
  const today = startOfDay(dayKey(new Date()));
  const [todayCounts, monthCounts, trend, roles, userStates, workStates, publishers, activity] = await Promise.all([
    countToday(today),
    countSince(new Date(today.getTime() - 29 * dayMs)),
    getTrend(today),
    db().user.groupBy({ by: ["role"], where: { deletedAt: null }, _count: true }),
    db().user.groupBy({ by: ["status"], where: { deletedAt: null }, _count: true }),
    db().work.groupBy({ by: ["status"], _count: true }),
    db().publisher.count({ where: { archivedAt: null } }),
    getLatestActivity(),
  ]);
  return {
    today: todayCounts,
    month: monthCounts,
    trend,
    roles,
    userStates,
    workStates,
    publishers,
    activity,
  };
}
