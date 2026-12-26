import "server-only";

import { getLastDraftCheck } from "@/server/content/publish";
import { db } from "@/server/db";

import { getLastDayClose } from "./day-close-archive";

type Table = { name: string; rows: bigint | null; bytes: bigint | null };

/** Yapı adımlarının tablosu, veritabanı `db:kur` ile kurulmadıysa hiç yoktur. */
async function getMigrations() {
  const [{ count }] = await db().$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(*) AS count FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '_prisma_migrations'`;
  if (count === BigInt(0)) return { applied: 0, state: "wait" as const };

  const steps = await db().$queryRaw<{ isApplied: bigint }[]>`
    SELECT finished_at IS NOT NULL AS isApplied FROM _prisma_migrations WHERE rolled_back_at IS NULL`;
  const applied = steps.filter(({ isApplied }) => Number(isApplied) === 1).length;
  return { applied, state: applied === steps.length ? ("good" as const) : ("bad" as const) };
}

export async function getSystem() {
  const start = performance.now();
  const [{ version }] = await db().$queryRaw<{ version: string }[]>`SELECT VERSION() AS version`;
  const responseTime = Math.max(1, Math.round(performance.now() - start));

  const tables = await db().$queryRaw<Table[]>`
    SELECT TABLE_NAME AS name, TABLE_ROWS AS \`rows\`, DATA_LENGTH + INDEX_LENGTH AS bytes
    FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE'
    ORDER BY bytes DESC`;
  const sized = tables.map(({ name, rows, bytes }) => ({ id: name, rows: Number(rows ?? 0), bytes: Number(bytes ?? 0) }));

  return {
    responseTime,
    databaseVersion: version,
    databaseSize: sized.reduce((total, { bytes }) => total + bytes, 0),
    largestTables: sized.slice(0, 12),
    migrations: await getMigrations(),
    memory: process.memoryUsage().rss,
    uptime: process.uptime(),
  };
}

const lastSent = async (template: string) =>
  (await db().emailDelivery.aggregate({ where: { template }, _max: { attemptedAt: true } }))._max.attemptedAt;

/** İşlerin en son ne zaman iz bıraktığı; özetler, en az bir üyeye gönderildiyse görünür. */
export async function getLastJobs() {
  const [emails, bookIndex, writerSummary, weeklySummary, dayClose] = await Promise.all([
    db().emailOperationsSchedulerState.aggregate({ _max: { lastSuccessAt: true } }),
    db().bookIndexFetchRun.aggregate({ _max: { startedAt: true } }),
    lastSent("writer_daily_summary"),
    lastSent("weekly_discovery_summary"),
    getLastDayClose(),
  ]);
  return {
    emails: emails._max.lastSuccessAt,
    bookIndex: bookIndex._max.startedAt,
    writerSummary,
    weeklySummary,
    dayClose,
    contentSchedule: getLastDraftCheck(),
  };
}
