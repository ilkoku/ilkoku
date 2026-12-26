import "server-only";

import { createHash, createHmac } from "node:crypto";

import type { ReadingDeviceClass } from "@/generated/prisma/client";
import { audit } from "@/server/account/audit";
import { db } from "@/server/db";

const minutes = (count: number) => count * 60 * 1000;

const accessWindow = minutes(15);
/** Bu sınırlara ulaşan okuma "incelenecek" diye işaretlenir; okurun erişimi kesilmez. */
const signals = {
  rapid_navigation: { score: 50, limit: 12 },
  multiple_devices: { score: 25, limit: 3 },
  network_churn: { score: 25, limit: 4 },
};
type Signal = keyof typeof signals;

export const minimumKeyLength = 64;

function deviceOf(userAgent: string | null): ReadingDeviceClass {
  if (!userAgent) return "unknown";
  if (/bot|crawler|spider|slurp|headless|lighthouse/i.test(userAgent)) return "bot";
  if (/ipad|tablet|kindle|silk/i.test(userAgent)) return "tablet";
  return /mobile|iphone|ipod|windows phone/i.test(userAgent) ? "mobile" : "desktop";
}

/** Adres ve tarayıcı bilgisi yalnız anahtarlı özet olarak saklanır; anahtar tanımlı değilse hiç saklanmaz. */
function protect(value: string | null, category: "network" | "user-agent"): string | null {
  const key = process.env.READING_ACCESS_HASH_SECRET?.trim() ?? "";
  if (!value || key.length < minimumKeyLength) return null;
  return createHmac("sha256", key).update(`${category}:${value}`).digest("hex");
}

/** Okurun son hareketlerinde olağandışı ne var? */
async function findSignals(userId: string, now: number): Promise<Signal[]> {
  const recent = await db().readingAccess.findMany({
    where: { userId, lastSeenAt: { gte: new Date(now - minutes(60)) } },
    select: { chapterId: true, userAgentHash: true, ipHash: true, lastSeenAt: true },
  });
  const latest = recent.filter(({ lastSeenAt }) => lastSeenAt.getTime() >= now - minutes(10));
  const different = (values: (string | null)[]) => new Set(values.filter((value) => value !== null)).size;
  const counts: Record<Signal, number> = {
    rapid_navigation: different(latest.map(({ chapterId }) => chapterId)),
    multiple_devices: different(recent.map(({ userAgentHash }) => userAgentHash)),
    network_churn: different(recent.map(({ ipHash }) => ipHash)),
  };
  return (Object.keys(signals) as Signal[]).filter((signal) => counts[signal] >= signals[signal].limit);
}

type Opening = { userId: string; sessionId: string; workId: string; chapterId: string };
type Visitor = { ip: string | null; userAgent: string | null };

async function flag(id: string, { userId, workId }: Opening, flags: Signal[], now: number) {
  const riskScore = flags.reduce((total, signal) => total + signals[signal].score, 0);
  await db().$transaction(async (transaction) => {
    await transaction.readingAccess.update({
      where: { id },
      data: { riskLevel: "watch", riskScore, riskFlags: JSON.stringify(flags) },
    });
    // Aynı okur için saatte bir denetim kaydı yeter.
    const isKnown = await transaction.auditLog.count({
      where: { action: "reading_access_flagged", actorId: userId, createdAt: { gte: new Date(now - minutes(60)) } },
    });
    if (isKnown > 0) return;
    await audit(transaction, {
      action: "reading_access_flagged",
      userId,
      entity: { type: "ReadingAccess", id },
      details: { flags, riskScore, workId },
    });
  });
}

/**
 * Bölümün açıldığını kaydeder. Aynı bölümün 15 dakika içindeki açılışları tek satırda sayılır;
 * anahtar canlı siteyle aynı kurulur.
 */
export async function recordOpening(opening: Opening, { ip, userAgent }: Visitor) {
  const { userId, sessionId, chapterId } = opening;
  const now = Date.now();
  const dedupeKey = createHash("sha256")
    .update(["reading-access-v1", userId, sessionId, chapterId, Math.floor(now / accessWindow)].join(":"))
    .digest("hex");
  const seen = {
    lastSeenAt: new Date(now),
    deviceClass: deviceOf(userAgent),
    ipHash: protect(ip, "network"),
    userAgentHash: protect(userAgent, "user-agent"),
  };

  try {
    const { id } = await db().readingAccess.upsert({
      where: { dedupeKey },
      create: { ...opening, ...seen, dedupeKey },
      update: { ...seen, viewCount: { increment: 1 } },
      select: { id: true },
    });
    const flags = await findSignals(userId, now);
    if (flags.length > 0) await flag(id, opening, flags, now);
  } catch (error) {
    console.error("Okuma erişimi kaydedilemedi:", error);
  }
}
