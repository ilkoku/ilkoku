import "server-only";

import { randomUUID } from "node:crypto";
import { z } from "zod";

import { noticeMessages as messages, noticesPage } from "@/content/cms/pages";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";

type Audience = keyof typeof noticesPage.audiences;
type Level = keyof typeof noticesPage.levels;

const keysOf = <Key extends string>(labels: Record<Key, string>) => Object.keys(labels) as [Key, ...Key[]];

/** Kayıt biçimi canlı sitedekiyle aynıdır. */
const noticeSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  audience: z.enum(keysOf<Audience>(noticesPage.audiences)).catch("all"),
  level: z.enum(keysOf<Level>(noticesPage.levels)).catch("info"),
  startsAt: z.string().nullish(),
  endsAt: z.string().nullish(),
});

/** Eski kayıtlarda saat dilimi yazmaz; o saatler Türkiye saatidir. */
const readTime = (time: string | null | undefined) => {
  if (!time) return null;
  const date = new Date(/(Z|[+-]\d\d:\d\d)$/.test(time) ? time : `${time}+03:00`);
  return Number.isNaN(date.getTime()) ? null : date;
};

export type NoticeState = keyof typeof noticesPage.states;
type Row = { valueJson: string; status: "draft" | "published" | "archived" };

function readNotice({ valueJson, status }: Row, now: Date) {
  const { data } = noticeSchema.safeParse(JSON.parse(valueJson));
  if (!data) return null;
  const startsAt = readTime(data.startsAt);
  const endsAt = readTime(data.endsAt);
  const state: NoticeState =
    status !== "published" ? status : endsAt && endsAt <= now ? "ended" : startsAt && startsAt > now ? "waiting" : "live";
  return { ...data, startsAt, endsAt, status, state };
}

export type Notice = Omit<NonNullable<ReturnType<typeof readNotice>>, "state"> & { state: NoticeState };

const namespace = "announcement";
const shownNotices = 3;
const keyOf = (id: string) => ({ namespace_contentKey: { namespace, contentKey: `notice_${id}` } });

export async function getNotices(): Promise<Notice[]> {
  const rows = await db().siteContent.findMany({
    where: { namespace },
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: { valueJson: true, status: true },
  });
  const now = new Date();
  const notices = rows.map((row) => readNotice(row, now)).filter((notice) => notice !== null);
  const live = notices.filter(({ state }) => state === "live");
  return notices.map((notice): Notice => {
    const isBefore = ({ audience }: Pick<Notice, "audience">) => audience === "all" || audience === notice.audience;
    const isCrowded = live.slice(0, Math.max(0, live.indexOf(notice))).filter(isBefore).length >= shownNotices;
    return isCrowded ? { ...notice, state: "crowded" } : notice;
  });
}

/** Ziyaretçiye gösterilecek duyurular; giriş yapmamış ziyaretçi yalnız herkese yazılanları görür. */
export async function getLiveNotices(role: string | null) {
  const rows = await db().siteContent.findMany({
    where: { namespace, status: "published" },
    orderBy: { updatedAt: "desc" },
    select: { valueJson: true, status: true },
  });
  const now = new Date();
  return rows
    .map((row) => readNotice(row, now))
    .filter((notice) => notice?.state === "live" && (notice.audience === "all" || notice.audience === role))
    .slice(0, shownNotices)
    .map((notice) => {
      const { id, title, body, level } = notice!;
      return { id, title, body, level };
    });
}

export type NoticeInput = {
  id?: string;
  title: string;
  body: string;
  audience: Audience;
  level: Level;
  startsAt: Date | null;
  endsAt: Date | null;
  status: "draft" | "published";
};

export async function saveNotice({ id, status, startsAt, endsAt, ...notice }: NoticeInput, userId: string) {
  const noticeId = id ?? randomUUID();
  const data = {
    status,
    publishedAt: status === "published" ? new Date() : null,
    updatedById: userId,
    valueJson: JSON.stringify({
      id: noticeId,
      ...notice,
      startsAt: startsAt?.toISOString() ?? null,
      endsAt: endsAt?.toISOString() ?? null,
      timezone: "Europe/Istanbul",
    }),
  };
  if (!id) await db().siteContent.create({ data: { namespace, contentKey: `notice_${noticeId}`, ...data } });
  else if ((await db().siteContent.updateMany({ where: { namespace, contentKey: `notice_${id}` }, data })).count === 0) {
    throw new AccountError(messages.missing);
  }
}

export const archiveNotice = (id: string, userId: string) =>
  db().siteContent.update({ where: keyOf(id), data: { status: "archived", updatedById: userId } });

/** Yalnız sitede olmayan duyuru silinir. */
export async function deleteNotice(id: string) {
  const { count } = await db().siteContent.deleteMany({
    where: { namespace, contentKey: `notice_${id}`, status: { not: "published" } },
  });
  if (count === 0) throw new AccountError(messages.missing);
}
