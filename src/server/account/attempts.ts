import "server-only";

import { randomUUID } from "node:crypto";

import { db } from "@/server/db";

import { sha256 } from "./token";

const windowMs = 15 * 60 * 1000;
const keepMs = 24 * 60 * 60 * 1000;

/** On beş dakikada izin verilen deneme sayısı. */
const limits = {
  login: { email: 5, ip: 30 },
  password_reset: { email: 3, ip: 10 },
  site_contact: { email: 3, ip: 10 },
} as const;

type Kind = keyof typeof limits;
export type Attempt = { kind: Kind; email: string; ip: string | null };

/** Özet biçimi canlı sitedekiyle aynıdır; geçişte sayaçlar sıfırlanmaz. */
function keys({ kind, email, ip }: Attempt) {
  const prefix = kind === "login" ? "" : `${kind}:`;
  return { emailHash: sha256(`${prefix}email:${email}`), ipHash: ip && sha256(`${prefix}ip:${ip}`) };
}

export async function isBlocked(attempt: Attempt): Promise<boolean> {
  const { emailHash, ipHash } = keys(attempt);
  const createdAt = { gte: new Date(Date.now() - windowMs) };
  const limit = limits[attempt.kind];

  if ((await db().loginFailure.count({ where: { emailHash, createdAt } })) >= limit.email) return true;
  return ipHash !== null && (await db().loginFailure.count({ where: { ipHash, createdAt } })) >= limit.ip;
}

export async function recordAttempt(attempt: Attempt) {
  await db().loginFailure.create({ data: { id: randomUUID(), ...keys(attempt) } });
  await db().loginFailure.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - keepMs) } } });
}

export async function clearAttempts(attempt: Attempt) {
  await db().loginFailure.deleteMany({ where: { emailHash: keys(attempt).emailHash } });
}
