import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";

/*
 * Giriş deneme sınırı.
 *
 * Son 15 dakikada aynı e-posta için 5, aynı IP için 30 başarısız deneme
 * olunca yeni denemeler şifre kontrol edilmeden reddedilir. Başarılı giriş
 * o e-postanın sayacını sıfırlar. Tablo raw SQL ile okunur
 * (WriterDailyWordBaseline ile aynı desen); veritabanı hatasında giriş
 * engellenmez, yalnızca loglanır.
 */

export const LOGIN_FAILURE_WINDOW_MS = 15 * 60 * 1000;
export const MAX_FAILURES_PER_EMAIL = 5;
export const MAX_FAILURES_PER_IP = 30;
const RETENTION_MS = 24 * 60 * 60 * 1000;

// Şifre sıfırlama istekleri aynı tabloda, ayrı bir anahtar alanında sayılır
// (özet önekiyle); giriş sayaçlarına karışmaz.
type ThrottleScope = "login" | "password_reset";

export const PASSWORD_RESET_WINDOW_MS = 15 * 60 * 1000;
export const MAX_RESET_REQUESTS_PER_EMAIL = 3;
export const MAX_RESET_REQUESTS_PER_IP = 10;

function digest(kind: "email" | "ip", value: string, scope: ThrottleScope = "login") {
  const prefix = scope === "login" ? kind : `${scope}:${kind}`;
  return createHash("sha256").update(`${prefix}:${value}`).digest("hex");
}

function emailKey(email: string, scope: ThrottleScope = "login") {
  return digest("email", email.trim().toLowerCase(), scope);
}

function ipKey(ipAddress: string | null | undefined, scope: ThrottleScope = "login") {
  return ipAddress ? digest("ip", ipAddress, scope) : null;
}

/** İstek başlıklarından istemci IP'si (Cloudflare, proxy, doğrudan). */
export function requestIpFromHeaders(requestHeaders: Headers) {
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  const candidate =
    requestHeaders.get("cf-connecting-ip") ||
    forwarded ||
    requestHeaders.get("x-real-ip") ||
    "";

  if (!candidate || candidate.length > 45 || !/^[0-9a-fA-F:.]+$/.test(candidate)) {
    return null;
  }

  return candidate;
}

type CountRow = { failures: bigint | number | string };

async function countSince(
  column: "emailHash" | "ipHash",
  key: string,
  since: Date,
) {
  const rows =
    column === "emailHash"
      ? await prisma.$queryRaw<CountRow[]>`
          SELECT COUNT(*) AS failures
          FROM LoginFailure
          WHERE emailHash = ${key}
            AND createdAt >= ${since}
        `
      : await prisma.$queryRaw<CountRow[]>`
          SELECT COUNT(*) AS failures
          FROM LoginFailure
          WHERE ipHash = ${key}
            AND createdAt >= ${since}
        `;

  return Number(rows[0]?.failures ?? 0);
}

export async function isLoginThrottled(input: {
  email: string;
  ipAddress?: string | null;
}) {
  try {
    const since = new Date(Date.now() - LOGIN_FAILURE_WINDOW_MS);

    if (
      (await countSince("emailHash", emailKey(input.email), since)) >=
      MAX_FAILURES_PER_EMAIL
    ) {
      return true;
    }

    const ip = ipKey(input.ipAddress);

    return ip
      ? (await countSince("ipHash", ip, since)) >= MAX_FAILURES_PER_IP
      : false;
  } catch (error) {
    console.error("LOGIN_THROTTLE_CHECK_FAILED", error);
    return false;
  }
}

export async function recordLoginFailure(input: {
  email: string;
  ipAddress?: string | null;
}) {
  try {
    await prisma.$executeRaw`
      INSERT INTO LoginFailure (id, emailHash, ipHash, createdAt)
      VALUES (${randomUUID()}, ${emailKey(input.email)}, ${ipKey(input.ipAddress)}, CURRENT_TIMESTAMP(3))
    `;

    // Eski kayıtları ara ara temizle; her denemede küçük bir parti yeter.
    await prisma.$executeRaw`
      DELETE FROM LoginFailure
      WHERE createdAt < ${new Date(Date.now() - RETENTION_MS)}
      LIMIT 200
    `;
  } catch (error) {
    console.error("LOGIN_THROTTLE_RECORD_FAILED", error);
  }
}

export async function clearLoginFailures(email: string) {
  try {
    await prisma.$executeRaw`
      DELETE FROM LoginFailure
      WHERE emailHash = ${emailKey(email)}
    `;
  } catch (error) {
    console.error("LOGIN_THROTTLE_CLEAR_FAILED", error);
  }
}

/**
 * Şifre sıfırlama isteği sınırı: son 15 dakikada aynı e-posta için 3, aynı
 * IP için 10 istek. Her istek (hesap olsun olmasın) sayılır; sınırdaki
 * istek sessizce yutulur, çağıran aynı "e-posta gönderildi" yanıtını verir
 * ki hesabın varlığı anlaşılmasın. Veritabanı hatasında istek engellenmez.
 */
export async function consumePasswordResetAllowance(input: {
  email: string;
  ipAddress?: string | null;
}) {
  const emailHash = emailKey(input.email, "password_reset");
  const ipHash = ipKey(input.ipAddress, "password_reset");

  try {
    const since = new Date(Date.now() - PASSWORD_RESET_WINDOW_MS);
    const throttled =
      (await countSince("emailHash", emailHash, since)) >= MAX_RESET_REQUESTS_PER_EMAIL ||
      (ipHash ? (await countSince("ipHash", ipHash, since)) >= MAX_RESET_REQUESTS_PER_IP : false);

    if (throttled) return false;

    await prisma.$executeRaw`
      INSERT INTO LoginFailure (id, emailHash, ipHash, createdAt)
      VALUES (${randomUUID()}, ${emailHash}, ${ipHash}, CURRENT_TIMESTAMP(3))
    `;
    return true;
  } catch (error) {
    console.error("PASSWORD_RESET_THROTTLE_FAILED", error);
    return true;
  }
}
