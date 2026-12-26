import "server-only";

import { contentHome } from "@/content/cms/navigation";
import { accessMessages as messages, accessPage } from "@/content/cms/pages";
import { AccountError } from "@/server/account/error";
import { isAdmin } from "@/server/admin/access";
import { db } from "@/server/db";
import type { Envelope } from "@/server/mail/editor-letters";
import { appUrl } from "@/server/mail/letter";

import { logContent } from "./log";

const { news } = accessPage;

export const getContentTeam = () =>
  db().contentManagerAccess.findMany({
    orderBy: [{ active: "desc" }, { updatedAt: "desc" }],
    select: {
      id: true,
      active: true,
      canPublish: true,
      grantedAt: true,
      revokedAt: true,
      user: { select: { fullName: true, email: true } },
      grantedBy: { select: { fullName: true } },
    },
  });

export async function grantAccess(email: string, canPublish: boolean, adminId: string): Promise<Envelope> {
  const user = await db().user.findUnique({
    where: { email },
    select: { id: true, email: true, fullName: true, role: true, status: true, isBanned: true, deletedAt: true },
  });
  if (!user || user.status !== "active" || user.isBanned || user.deletedAt) throw new AccountError(messages.missing);
  if (isAdmin(user)) throw new AccountError(messages.admin);

  const data = { active: true, canPublish, revokedAt: null, grantedById: adminId, grantedAt: new Date() };
  await db().contentManagerAccess.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...data },
    update: data,
  });
  await logContent(adminId, "content_access_granted", "User", user.id, { canPublish });

  const text = news[canPublish ? "publish" : "draft"];
  await notify(user.id, news.title, text);
  return {
    to: user,
    letter: {
      template: "content_access_granted",
      subject: `İlkOku · ${news.title}`,
      title: news.title,
      paragraphs: [text],
      action: { label: news.open, url: `${appUrl}${contentHome}` },
    },
  };
}

const notify = (userId: string, title: string, message: string) =>
  db().notification.create({ data: { userId, type: "system", title, message } });

export async function revokeAccess(id: string, adminId: string) {
  const access = await db().contentManagerAccess.findFirst({ where: { id, active: true }, select: { userId: true } });
  if (!access) return;
  await db().contentManagerAccess.update({
    where: { id },
    data: { active: false, canPublish: false, revokedAt: new Date() },
  });
  await logContent(adminId, "content_access_revoked", "User", access.userId);
  await notify(access.userId, news.revokedTitle, news.revokedText);
}
