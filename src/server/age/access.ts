import "server-only";

import { redirect } from "next/navigation";
import { z } from "zod";

import type { User } from "@/generated/prisma/client";
import { audit } from "@/server/account/audit";
import { db, type Transaction } from "@/server/db";

import { adultAge, minimumAge } from "./birth-date";

/*
 * Yaş bilgisi ve 18+ onayı ayrı bir tabloda değil, denetim kaydında durur: en son kayıt geçerlidir
 * ve onayın ne zaman verilip ne zaman geri alındığı silinmeden kalır.
 */
const ageEntity = "AgeVerification";
const consentEntity = "AdultContentConsent";

const ageRecord = z.object({ adultEligibleAt: z.coerce.date() });
const consentRecord = z.object({ consented: z.literal(true) });

async function latestRecord<Output>(
  client: Transaction,
  userId: string,
  entityType: string,
  schema: z.ZodType<Output>,
) {
  const record = await client.auditLog.findFirst({
    where: { action: "profile_updated", actorId: userId, entityId: userId, entityType },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true, metadata: true },
  });
  if (!record?.metadata) return null;

  try {
    const { data } = schema.safeParse(JSON.parse(record.metadata));
    return data ? { data, at: record.createdAt } : null;
  } catch {
    return null;
  }
}

/** Yaş bilgisi 18 yaşın dolacağı gün olarak saklanır; üyelik yaşı da ondan bulunur. */
function isUnderage(adultEligibleAt: Date) {
  const memberSince = new Date(adultEligibleAt);
  memberSince.setUTCFullYear(memberSince.getUTCFullYear() - (adultAge - minimumAge));
  return memberSince > new Date();
}

export type AgeAccess = {
  needsBirthDate: boolean;
  /** En küçük üyelik yaşının altında; yaşı dolana kadar hiçbir alan açılmaz. */
  isUnderage: boolean;
  isAdult: boolean;
  /** 18 yaşını doldurmuş ve ayrıca açık onay vermiş mi? */
  canReadAdult: boolean;
};

/** Bir işlemin içinden çağrılıyorsa o işlem verilir: site tek bağlantıyla çalışır, ikincisi beklemede kalır. */
export async function getAgeAccess(
  { id, role }: Pick<User, "id" | "role">,
  client: Transaction = db(),
): Promise<AgeAccess> {
  if (role === "admin") return { needsBirthDate: false, isUnderage: false, isAdult: true, canReadAdult: true };

  const [age, consent] = await Promise.all([
    latestRecord(client, id, ageEntity, ageRecord),
    latestRecord(client, id, consentEntity, consentRecord),
  ]);
  const isAdult = age !== null && age.data.adultEligibleAt <= new Date();
  return {
    needsBirthDate: age === null,
    isUnderage: age !== null && isUnderage(age.data.adultEligibleAt),
    isAdult,
    canReadAdult: isAdult && consent !== null,
  };
}

export const agePath = (next: string) => `/yas-dogrulama?sonraki=${encodeURIComponent(next)}`;
export const consentPath = (next: string) => `/yetiskin-icerik-onayi?sonraki=${encodeURIComponent(next)}`;
export const deniedPath = (source: string) => `/erisim-reddedildi?kaynak=${source}`;

/** Üye alanlarının yaş kapısı: yaşı bilinmeyen de küçük olan da yaş sayfasına gider. */
export async function requireAge(user: Pick<User, "id" | "role">, path: string): Promise<AgeAccess> {
  const access = await getAgeAccess(user);
  if (access.needsBirthDate || access.isUnderage) redirect(agePath(path));
  return access;
}

/** 18+ eserin kapısı: eksik olan adıma yollar, tamamlanınca aynı sayfaya döndürür. */
export async function requireAdult(user: Pick<User, "id" | "role">, path: string) {
  const access = await requireAge(user, path);
  if (!access.isAdult) redirect(deniedPath("18-plus"));
  if (!access.canReadAdult) redirect(consentPath(path));
}

/** Doğum tarihi bir kez alınır; sonradan değiştirilemez. */
export async function saveBirthDate(transaction: Transaction, userId: string, birthDate: Date) {
  const birthYear = birthDate.getUTCFullYear();
  const adultEligibleAt = new Date(birthDate);
  adultEligibleAt.setUTCFullYear(birthYear + adultAge);

  const saved = await transaction.auditLog.findFirst({
    where: { action: "profile_updated", actorId: userId, entityId: userId, entityType: ageEntity },
    select: { id: true },
  });
  if (saved) return;

  await transaction.profile.upsert({ where: { userId }, create: { userId, birthYear }, update: { birthYear } });
  await audit(transaction, {
    action: "profile_updated",
    userId,
    entity: { type: ageEntity, id: userId },
    details: { adultEligibleAt, birthYear, source: "self_declared_birth_date" },
  });
}

export const saveAdultConsent = (userId: string, consented: boolean) =>
  audit(db(), {
    action: "profile_updated",
    userId,
    entity: { type: consentEntity, id: userId },
    details: { consented },
  });
