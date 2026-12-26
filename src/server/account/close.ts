import "server-only";

import { closeAccount as texts, messages } from "@/content/account";
import { db, type Transaction } from "@/server/db";
import { removeDesk } from "@/server/writer/desk-settings";

import { isBlocked, recordAttempt, type Attempt } from "./attempts";
import { audit } from "./audit";
import { AccountError } from "./error";
import { checkPassword } from "./password";
import { lockAccount } from "./user";

/** Kapanınca başkasının işini yarıda bırakacak görevler; önce üye bunları devreder ya da bitirir. */
async function findObstacle(client: Transaction | ReturnType<typeof db>, userId: string) {
  const reviewing = { editorId: userId, status: { in: ["assigned" as const, "in_progress" as const] } };
  const [owned, reviews, requests] = [
    await client.publisherMembership.count({ where: { userId, role: "owner", active: true } }),
    await client.editorReviewAssignment.count({ where: reviewing }),
    await client.publisherEditorRequest.count({ where: { assignedEditorId: userId, status: "in_progress" } }),
  ];
  if (owned > 0) return texts.obstacles.owner;
  return reviews + requests > 0 ? texts.obstacles.editor : null;
}

export const getCloseObstacle = (userId: string) => findObstacle(db(), userId);

/**
 * Hesabı üyenin isteğiyle kapatır. Yönetimin kapattığı hesapla aynı durumdur: kayıtlar silinmez,
 * eserler okurdan gizlenir, satın alınmış eserler alıcısında kalır, yönetim yeniden açabilir.
 */
export async function closeAccount(userId: string, password: string, ip: string | null) {
  const found = await db().user.findUniqueOrThrow({ where: { id: userId } });
  if (found.role === "admin") throw new AccountError(texts.obstacles.admin);

  const attempt: Attempt = { kind: "login", email: found.email, ip };
  if (await isBlocked(attempt)) throw new AccountError(messages.tooManyAttempts);
  if (!(await checkPassword(password, found.passwordHash))) {
    await recordAttempt(attempt);
    throw new AccountError(messages.wrongCurrentPassword, "close-password");
  }

  return db().$transaction(async (transaction) => {
    const user = await lockAccount(transaction, userId);
    if (!user || user.passwordHash !== found.passwordHash) throw new AccountError(messages.failed);
    const obstacle = await findObstacle(transaction, userId);
    if (obstacle) throw new AccountError(obstacle);

    await transaction.user.update({ where: { id: userId }, data: { status: "disabled" } });
    await transaction.session.deleteMany({ where: { userId } });
    await transaction.passwordResetToken.deleteMany({ where: { userId, usedAt: null } });
    await removeDesk(transaction, userId);
    await audit(transaction, {
      action: "user_status_changed",
      userId,
      entity: { type: "User", id: userId },
      details: {
        source: "member_closed_account",
        oldStatus: user.status,
        newStatus: "disabled",
        publicId: user.publicId,
        sessionsRevoked: true,
      },
    });
    return { user, at: new Date() };
  });
}
