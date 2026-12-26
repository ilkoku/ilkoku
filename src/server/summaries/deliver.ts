import "server-only";

import { randomUUID } from "node:crypto";

import type { Prisma } from "@/generated/prisma/client";
import { sendLetter, type Letter, type Recipient } from "@/server/mail/letter";

export type Member = Recipient & { id: string };

/** Özetin gönderim kaydı; aynı üyeye aynı dönem için ikinci özet gitmez. */
export type Ledger = {
  open: (row: { id: string; memberId: string }) => Promise<Prisma.BatchPayload>;
  /** Hazırlanırken kesilmiş kaydı yeniden açar. Gönderimi belirsiz kalan özet yeniden denenmez. */
  reopen: (memberId: string) => Promise<string | null>;
  close: (
    id: string,
    data: { status: Status; metrics?: string; failureMessage?: string; sentAt?: Date },
  ) => Promise<unknown>;
};

type Status = "sent" | "skipped" | "failed" | "review";

export type Summary = { figures: Record<string, number>; letter: Letter };

/** Üyelere sırayla özet yollar; hareketi olmayan üyeye e-posta gitmez. */
export async function deliverSummaries<Row extends Member>(
  members: Row[],
  ledger: Ledger,
  prepare: (member: Row) => Promise<Summary | null>,
) {
  const counts: Record<Status | "duplicate", number> = { sent: 0, skipped: 0, failed: 0, review: 0, duplicate: 0 };

  for (const member of members) {
    const newId = randomUUID();
    const isNew = (await ledger.open({ id: newId, memberId: member.id })).count === 1;
    const id = isNew ? newId : await ledger.reopen(member.id);
    if (!id) {
      counts.duplicate++;
      continue;
    }

    let summary: Summary | null;
    try {
      summary = await prepare(member);
    } catch (error) {
      console.error("Özet hazırlanamadı:", error);
      await ledger.close(id, { status: "failed", failureMessage: String(error).slice(0, 1000) });
      counts.failed++;
      continue;
    }

    // E-posta sunucusu yanıt vermediyse ileti gitmiş de olabilir; ayrıntı e-posta kayıtlarındadır.
    const status = !summary ? "skipped" : (await sendLetter(member, summary.letter)) ? "sent" : "review";
    await ledger.close(id, {
      status,
      metrics: summary ? JSON.stringify(summary.figures) : undefined,
      sentAt: status === "sent" ? new Date() : undefined,
    });
    counts[status]++;
  }
  return { members: members.length, ...counts };
}
