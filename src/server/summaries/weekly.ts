import "server-only";

import { activityOf, weeklySummary as texts, type Activity } from "@/content/summaries";
import type { UserRole } from "@/generated/prisma/client";
import { addDays, type Period } from "@/lib/days";
import { longDate, shortDateTime } from "@/lib/format";
import { db } from "@/server/db";
import { appUrl } from "@/server/mail/letter";

import { deliverSummaries, type Ledger, type Member, type Summary } from "./deliver";

const memberLimit = 1000;
const highlightLimit = 8;
const activityNames = Object.keys(texts.activities) as Activity[];

const notificationsPath = (role: UserRole) =>
  role === "editor" ? "/editor/bildirimler" : role === "publisher" ? "/yayinevi/bildirimler" : "/bildirimler";

async function prepare({ id, role }: Member & { role: UserRole }, { start, end }: Period): Promise<Summary | null> {
  const notifications = await db().notification.findMany({
    where: { userId: id, createdAt: { gte: start, lt: end } },
    orderBy: { createdAt: "desc" },
    select: { type: true, title: true, message: true, readAt: true, createdAt: true },
  });
  if (notifications.length === 0) return null;

  const total = notifications.length;
  const unread = notifications.filter(({ readAt }) => !readAt).length;
  const counts = activityNames
    .map((name) => ({ name, count: notifications.filter(({ type }) => activityOf[type] === name).length }))
    .filter(({ count }) => count > 0);

  const week = `${longDate(start)} – ${longDate(addDays(end, -1))}`;
  const { optOut } = texts;
  return {
    figures: { total, unread, ...Object.fromEntries(counts.map(({ name, count }) => [name, count])) },
    letter: {
      template: "weekly_discovery_summary",
      subject: texts.subject(week),
      title: texts.title(week),
      paragraphs: [texts.text],
      figures: [
        [texts.total, total.toLocaleString("tr-TR")],
        [texts.unread, unread.toLocaleString("tr-TR")],
        ...counts.map(({ name, count }) => [texts.activities[name], count.toLocaleString("tr-TR")] as const),
      ],
      highlights: {
        title: texts.highlights,
        items: notifications.slice(0, highlightLimit).map(({ type, title, message, createdAt }) => ({
          title,
          text: message,
          note: `${texts.activities[activityOf[type]]} · ${shortDateTime(createdAt)}`,
        })),
      },
      action: { label: texts.action, url: appUrl + notificationsPath(role) },
      optOut: { ...optOut, url: appUrl + optOut.path },
    },
  };
}

/** Özet isteyen üyelere `monday` günü başlayan haftanın bildirimlerini yollar. */
export async function sendWeeklySummaries(monday: string, period: Period) {
  const members = await db().user.findMany({
    where: {
      status: "active",
      deletedAt: null,
      emailVerified: { not: null },
      notificationPreference: { is: { weeklySummaryEmail: true } },
    },
    orderBy: { createdAt: "asc" },
    take: memberLimit,
    select: { id: true, email: true, fullName: true, role: true },
  });

  const weekStart = new Date(monday);
  const table = db().weeklyDiscoverySummaryDelivery;
  const ledger: Ledger = {
    open: ({ id, memberId }) =>
      table.createMany({
        data: { id, userId: memberId, weekStart, periodStart: period.start, periodEnd: period.end },
        skipDuplicates: true,
      }),
    reopen: async (userId) => {
      const where = { userId, weekStart };
      const { count } = await table.updateMany({
        where: { ...where, status: "failed" },
        data: { status: "pending", failureMessage: null, attemptCount: { increment: 1 } },
      });
      return count === 1 ? (await table.findFirstOrThrow({ where, select: { id: true } })).id : null;
    },
    close: (id, data) => table.update({ where: { id }, data }),
  };
  return deliverSummaries(members, ledger, (member) => prepare(member, period));
}
