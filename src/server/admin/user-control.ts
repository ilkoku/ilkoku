import "server-only";

import { roleNames } from "@/content/account";
import { people } from "@/content/admin/people";
import type { UserStatus } from "@/generated/prisma/client";
import { isStandardRole, type standardRoles } from "@/lib/admin/roles";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { soldWork } from "@/server/commerce/seller";
import type { Transaction } from "@/server/db";
import { accountReopenedLetter, accountStoppedLetter } from "@/server/mail/account-mails";
import { removeDesk } from "@/server/writer/desk-settings";

import { asAdmin } from "./access";

const { messages } = people;

export async function lockUser(transaction: Transaction, userId: string) {
  await transaction.$queryRaw`SELECT id FROM User WHERE id = ${userId} FOR UPDATE`;
  const user = await transaction.user.findUnique({ where: { id: userId } });
  if (!user) throw new AccountError(messages.missing);
  return user;
}

/** Okur ile yazar arasında geçiş. Sonuç, yazarlığı biten üyenin okurlara satılmış eserlerinin sayısıdır. */
export const changeUserRole = (userId: string, role: (typeof standardRoles)[number]) =>
  asAdmin(async ({ transaction, adminId }) => {
    if (userId === adminId) throw new AccountError(messages.ownRole);
    const user = await lockUser(transaction, userId);
    if (!isStandardRole(user.role) || user.deletedAt) throw new AccountError(messages.lockedRole);
    if (user.role === role) return 0;

    await transaction.user.update({ where: { id: userId }, data: { role } });
    await transaction.notification.create({
      data: { userId, type: "system", ...people.roleNews(roleNames[role]) },
    });
    await audit(transaction, {
      action: "user_status_changed",
      userId: adminId,
      entity: { type: "User", id: userId },
      details: { source: "admin_user_role_changed", oldRole: user.role, newRole: role, publicId: user.publicId },
    });
    return role === "writer" ? 0 : transaction.work.count({ where: { ...soldWork, authorId: userId } });
  });

/**
 * Hesabı askıya alır, kapatır ya da yeniden açar. Kapanan hesabın bütün oturumları biter; sonuç,
 * kapanan yazarın okurlara satılmış eserlerinin sayısı ve üyeye gidecek mektuptur.
 */
export const changeUserStatus = (userId: string, status: UserStatus) =>
  asAdmin(async ({ transaction, adminId, activeAdmins }) => {
    const isClosing = status !== "active";
    if (isClosing && userId === adminId) throw new AccountError(messages.ownStatus);
    if (isClosing && activeAdmins.size <= 1 && activeAdmins.has(userId)) throw new AccountError(messages.lastAdmin);

    const user = await lockUser(transaction, userId);
    if (user.status === status && (isClosing || !user.deletedAt)) return { soldWorks: 0, envelope: null };

    await transaction.user.update({ where: { id: userId }, data: isClosing ? { status } : { status, deletedAt: null } });
    if (isClosing) await transaction.session.deleteMany({ where: { userId } });
    if (status === "disabled") await removeDesk(transaction, userId);
    await audit(transaction, {
      action: "user_status_changed",
      userId: adminId,
      entity: { type: "User", id: userId },
      details: {
        source: "admin_user_status_changed",
        oldStatus: user.status,
        newStatus: status,
        publicId: user.publicId,
        sessionsRevoked: isClosing,
      },
    });
    return {
      soldWorks: isClosing ? await transaction.work.count({ where: { ...soldWork, authorId: userId } }) : 0,
      envelope: { to: user, letter: isClosing ? accountStoppedLetter(status === "disabled") : accountReopenedLetter },
    };
  });
