import "server-only";

import { messages } from "@/content/account";
import { db } from "@/server/db";

import { clearAttempts, isBlocked, recordAttempt, type Attempt } from "./attempts";
import { audit } from "./audit";
import { AccountError } from "./error";
import { checkPassword } from "./password";
import { openSession } from "./session";
import { lockAccount } from "./user";

type Login = { email: string; password: string; deviceHash: string; ip: string | null; userAgent: string | null };

export async function logIn({ email, password, deviceHash, ip, userAgent }: Login) {
  const attempt: Attempt = { kind: "login", email, ip };
  // Sınır dolduysa doğru şifre de denenmez; yoksa sınırın anlamı kalmaz.
  if (await isBlocked(attempt)) throw new AccountError(messages.tooManyAttempts);

  const found = await db().user.findUnique({ where: { email } });
  const isCorrect = await checkPassword(password, found?.passwordHash);
  if (!found || !isCorrect) {
    await recordAttempt(attempt);
    throw new AccountError(messages.wrongCredentials);
  }

  const result = await db().$transaction(async (transaction) => {
    const user = await lockAccount(transaction, found.id);
    if (!user) throw new AccountError(messages.accountClosed);
    // Şifre bu arada değiştiyse eski şifreyle oturum açılmaz.
    if (user.passwordHash !== found.passwordHash) throw new AccountError(messages.failed);

    const seenBefore = await transaction.auditLog.count({
      where: { actorId: user.id, action: { in: ["login", "register"] }, metadata: { contains: deviceHash } },
    });
    const isNewDevice = seenBefore === 0;
    const now = new Date();

    await transaction.user.update({ where: { id: user.id }, data: { lastLoginAt: now } });
    await audit(transaction, {
      action: "login",
      userId: user.id,
      details: { deviceHash, isNewDevice, role: user.role },
      ip,
      userAgent,
    });
    return { user, isNewDevice, at: now, sessionToken: await openSession(transaction, user.id) };
  });

  await clearAttempts(attempt);
  return result;
}
