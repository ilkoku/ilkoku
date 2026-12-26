import "server-only";

import { messages } from "@/content/account";
import { db } from "@/server/db";

import { isBlocked, recordAttempt, type Attempt } from "./attempts";
import { audit } from "./audit";
import { AccountError } from "./error";
import { checkPassword, hashPassword } from "./password";
import { createToken, sha256 } from "./token";
import { lockAccount } from "./user";

const validFor = 60 * 60 * 1000;
const waitMs = 2 * 60 * 1000;

/**
 * Yenileme bağlantısı üretir. Hesap yoksa, istek çok sıksa ya da sınır dolduysa boş döner;
 * ekrana her durumda aynı yanıt verilir ki hesabın varlığı anlaşılmasın.
 */
export async function createPasswordReset(email: string, ip: string | null) {
  const attempt: Attempt = { kind: "password_reset", email, ip };
  if (await isBlocked(attempt)) return null;
  await recordAttempt(attempt);

  const found = await db().user.findUnique({ where: { email }, select: { id: true } });
  if (!found) return null;

  return db().$transaction(async (transaction) => {
    const user = await lockAccount(transaction, found.id);
    if (!user) return null;

    const recent = await transaction.passwordResetToken.count({
      where: { userId: user.id, createdAt: { gt: new Date(Date.now() - waitMs) } },
    });
    if (recent > 0) return null;

    const { token, tokenHash } = createToken();
    await transaction.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
    await transaction.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + validFor) },
    });
    await audit(transaction, { action: "password_reset_requested", userId: user.id });
    return { user, token };
  });
}

/** Yenileme bağlantısı hâlâ kullanılabilir mi? */
export async function isResetLinkOpen(token: string) {
  const open = { tokenHash: sha256(token), usedAt: null, expiresAt: { gt: new Date() } };
  return (await db().passwordResetToken.count({ where: open })) > 0;
}

/** E-postadaki bağlantıyla yeni şifre belirler ve üyenin bütün oturumlarını kapatır. */
export async function resetPassword(token: string, password: string) {
  const link = await db().passwordResetToken.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: { select: { passwordHash: true } } },
  });
  if (!link) throw new AccountError(messages.expiredLink);
  if (await checkPassword(password, link.user.passwordHash)) throw new AccountError(messages.samePassword);
  const passwordHash = await hashPassword(password);

  return db().$transaction(async (transaction) => {
    const user = await lockAccount(transaction, link.userId);
    const now = new Date();
    const { count } = await transaction.passwordResetToken.updateMany({
      where: { id: link.id, usedAt: null, expiresAt: { gt: now } },
      data: { usedAt: now },
    });
    if (!user || count === 0) throw new AccountError(messages.expiredLink);

    await transaction.user.update({ where: { id: user.id }, data: { passwordHash } });
    await transaction.session.deleteMany({ where: { userId: user.id } });
    await audit(transaction, {
      action: "password_changed",
      userId: user.id,
      details: { source: "password_reset", otherSessionsClosed: true },
    });
    return { user, at: now };
  });
}

type PasswordChange = { userId: string; sessionId: string; current: string; next: string; ip: string | null };

/** Hesabım sayfasından şifre değiştirir; yalnız bu cihazdaki oturum açık kalır. */
export async function changePassword({ userId, sessionId, current, next, ip }: PasswordChange) {
  const found = await db().user.findUniqueOrThrow({ where: { id: userId } });
  const attempt: Attempt = { kind: "login", email: found.email, ip };
  if (await isBlocked(attempt)) throw new AccountError(messages.tooManyAttempts);
  if (!(await checkPassword(current, found.passwordHash))) {
    await recordAttempt(attempt);
    throw new AccountError(messages.wrongCurrentPassword);
  }
  if (current === next) throw new AccountError(messages.samePassword);
  const passwordHash = await hashPassword(next);

  return db().$transaction(async (transaction) => {
    const user = await lockAccount(transaction, userId);
    if (!user || user.passwordHash !== found.passwordHash) throw new AccountError(messages.failed);

    await transaction.user.update({ where: { id: userId }, data: { passwordHash } });
    await transaction.session.deleteMany({ where: { userId, id: { not: sessionId } } });
    await transaction.passwordResetToken.deleteMany({ where: { userId, usedAt: null } });
    await audit(transaction, {
      action: "password_changed",
      userId,
      details: { source: "profile", otherSessionsClosed: true },
    });
    return { user, at: new Date() };
  });
}
