import "server-only";

import { redirect } from "next/navigation";

import { adminHome } from "@/content/admin/navigation";
import type { User } from "@/generated/prisma/client";
import { AccountError } from "@/server/account/error";
import { requireActor, requireUser } from "@/server/account/session";
import { deniedPath } from "@/server/age/access";
import { db, type Transaction } from "@/server/db";

export const isAdmin = (user: Pick<User, "role">) => user.role === "admin";

/** Yönetim sayfalarının kapısı. */
export async function requireAdmin(path: string = adminHome) {
  const user = await requireUser(path);
  if (!isAdmin(user)) redirect(deniedPath("yonetim"));
  return user;
}

/** Düğme ve form işlemlerinde yönetici: sayfadan çıkarmaz, nedenini söyler. */
export async function getActingAdmin() {
  const user = await requireActor();
  if (!isAdmin(user)) throw new AccountError("Bu işlem için etkin yönetici yetkisi gerekir.");
  return user;
}

export type AdminWork = { transaction: Transaction; adminId: string; activeAdmins: ReadonlySet<string> };

/**
 * Yönetici işlemini yürütür. Etkin yöneticilerin satırları işlem boyunca kilitlidir: yetkisi o anda
 * alınan yönetici işlem yapamaz, iki yönetici aynı anda birbirini kapatıp siteyi yöneticisiz bırakamaz.
 */
export async function asAdmin<Result>(run: (work: AdminWork) => Promise<Result>): Promise<Result> {
  const { id: adminId } = await getActingAdmin();
  return db().$transaction(async (transaction) => {
    const admins = await transaction.$queryRaw<{ id: string }[]>`
      SELECT id FROM User
      WHERE role = 'admin' AND status = 'active' AND isBanned = false AND deletedAt IS NULL
      ORDER BY id FOR UPDATE`;
    const activeAdmins = new Set(admins.map(({ id }) => id));
    if (!activeAdmins.has(adminId)) throw new AccountError("Bu işlem için etkin yönetici yetkisi gerekir.");
    return run({ transaction, adminId, activeAdmins });
  });
}
