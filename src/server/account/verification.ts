import "server-only";

import { messages } from "@/content/account";
import { db, type Transaction } from "@/server/db";

import { audit } from "./audit";
import { AccountError } from "./error";
import { createToken, sha256 } from "./token";
import { lockAccount } from "./user";

const validFor = 24 * 60 * 60 * 1000;
const waitMs = 60 * 1000;

/** Yeni bağlantı üretilince eskileri geçersiz olur. */
export async function createVerification(transaction: Transaction, userId: string): Promise<string> {
  const { token, tokenHash } = createToken();
  await transaction.emailVerificationToken.deleteMany({ where: { userId, usedAt: null } });
  await transaction.emailVerificationToken.create({
    data: { userId, tokenHash, expiresAt: new Date(Date.now() + validFor) },
  });
  return token;
}

export async function renewVerification(userId: string) {
  return db().$transaction(async (transaction) => {
    const user = await lockAccount(transaction, userId);
    if (!user) throw new AccountError(messages.failed);
    if (user.emailVerified) throw new AccountError(messages.alreadyVerified);

    const recent = await transaction.emailVerificationToken.count({
      where: { userId, createdAt: { gt: new Date(Date.now() - waitMs) } },
    });
    if (recent > 0) throw new AccountError(messages.verificationWait);

    return { user, token: await createVerification(transaction, userId) };
  });
}

/** Bağlantı geçerliyse e-postayı doğrulanmış sayar. Aynı bağlantıya ikinci kez basan üyeye hata gösterilmez. */
export async function verifyEmail(token: string): Promise<"verified" | "already" | "invalid"> {
  const link = await db().emailVerificationToken.findUnique({ where: { tokenHash: sha256(token) } });
  if (!link) return "invalid";

  return db().$transaction(async (transaction) => {
    const user = await lockAccount(transaction, link.userId);
    if (!user) return "invalid";
    if (user.emailVerified) return "already";

    const now = new Date();
    const { count } = await transaction.emailVerificationToken.updateMany({
      where: { id: link.id, usedAt: null, expiresAt: { gt: now } },
      data: { usedAt: now },
    });
    if (count === 0) return "invalid";

    await transaction.user.update({ where: { id: user.id }, data: { emailVerified: now } });
    await audit(transaction, { action: "email_verified", userId: user.id, details: { source: "verification_link" } });
    return "verified";
  });
}
