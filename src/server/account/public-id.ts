import "server-only";

import type { Transaction } from "@/server/db";

const letters = { user: "U", work: "W", comment: "C", publisher: "P" } as const;

/** Herkese açık kayıt numarası, ör. IKO-U-2026-000029. Her tür her yıl 1'den başlar. */
export async function nextPublicId(transaction: Transaction, type: keyof typeof letters): Promise<string> {
  const year = new Date().getUTCFullYear();
  const { lastNumber } = await transaction.identitySequence.upsert({
    where: { type_year: { type, year } },
    create: { type, year, lastNumber: 1 },
    update: { lastNumber: { increment: 1 } },
  });
  return `IKO-${letters[type]}-${year}-${String(lastNumber).padStart(6, "0")}`;
}
