import "server-only";

import type { User } from "@/generated/prisma/client";
import type { Transaction } from "@/server/db";

type AccountState = Pick<User, "status" | "isBanned" | "deletedAt">;

export const isOpen = (user: AccountState) => user.status === "active" && !user.isBanned && !user.deletedAt;

/**
 * Hesabı işlem bitene kadar kilitler. Aynı anda gelen iki istek (ör. giriş ile şifre değişikliği)
 * birbirinin yarım bıraktığı hâli görmez. Kapalı ya da silinmiş hesapta boş döner.
 */
export async function lockAccount(transaction: Transaction, userId: string): Promise<User | null> {
  await transaction.$queryRaw`SELECT id FROM User WHERE id = ${userId} FOR UPDATE`;
  const user = await transaction.user.findUnique({ where: { id: userId } });
  return user && isOpen(user) ? user : null;
}
