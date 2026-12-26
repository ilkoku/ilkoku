import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { contentHome } from "@/content/cms/navigation";
import type { User } from "@/generated/prisma/client";
import { AccountError } from "@/server/account/error";
import { getSession, requireActor, requireUser } from "@/server/account/session";
import { isAdmin } from "@/server/admin/access";
import { deniedPath } from "@/server/age/access";
import { db } from "@/server/db";

export type ContentRights = { user: User; isAdmin: boolean; canPublish: boolean };

/** Üyenin içerik yetkisi. Yönetici her şeyi yapar; içerik ekibi yalnız kendisine verileni. */
async function rightsOf(user: User): Promise<ContentRights | null> {
  if (isAdmin(user)) return { user, isAdmin: true, canPublish: true };
  const access = await db().contentManagerAccess.findUnique({ where: { userId: user.id } });
  return access?.active && !access.revokedAt ? { user, isAdmin: false, canPublish: access.canPublish } : null;
}

export const getContentRights = cache(async () => {
  const session = await getSession();
  return session ? rightsOf(session.user) : null;
});

/** İçerik sayfalarının kapısı. */
export async function requireContentRights(path: string = contentHome): Promise<ContentRights> {
  const rights = (await getContentRights()) ?? (await rightsOf(await requireUser(path)));
  if (!rights) redirect(deniedPath("icerik"));
  return rights;
}

export async function requireContentAdmin(path?: string): Promise<ContentRights> {
  const rights = await requireContentRights(path);
  if (!rights.isAdmin) redirect(deniedPath("icerik"));
  return rights;
}

/** Düğme ve form işlemlerinde içerik yetkisi: sayfadan çıkarmaz, nedenini söyler. */
export async function getActingContentRights(): Promise<ContentRights> {
  const rights = await rightsOf(await requireActor());
  if (!rights) throw new AccountError("İçerik yetkin kaldırılmış. Yöneticine danış.");
  return rights;
}

export async function getActingContentAdmin(): Promise<ContentRights> {
  const rights = await getActingContentRights();
  if (!rights.isAdmin) throw new AccountError("Bu işlemi yalnız yönetici yapabilir.");
  return rights;
}

/** Siteye çıkan her işlem yayın yetkisi ister; taslak hazırlamak istemez. */
export async function requirePublisher(): Promise<ContentRights> {
  const rights = await getActingContentRights();
  if (!rights.canPublish) throw new AccountError("Yayınlama yetkin yok. Taslağı kaydedebilirsin.");
  return rights;
}
