import "server-only";

import { randomUUID } from "node:crypto";

import { contractAnswered, contractPage } from "@/content/contracts";
import type { User } from "@/generated/prisma/client";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";

/** Taslak, gönderilene dek yalnız yönetimde görünür. */
const received = (recipientUserId: string) => ({ recipientUserId, status: { not: "draft" } }) as const;
const awaiting = { status: { in: ["sent", "viewed"] } } as const;

export const isAwaiting = (status: string) => awaiting.status.in.some((open) => open === status);

export async function getContracts(userId: string) {
  const contracts = await db().userContract.findMany({ where: received(userId), orderBy: { updatedAt: "desc" } });
  const works = await db().work.findMany({
    where: { id: { in: contracts.flatMap(({ relatedWorkId }) => relatedWorkId ?? []) } },
    select: { id: true, title: true },
  });
  const titles = new Map(works.map(({ id, title }) => [id, title]));
  return contracts.map(({ relatedWorkId, ...contract }) => ({
    id: contract.id,
    title: contract.titleSnapshot,
    status: contract.status,
    work: titles.get(relatedWorkId ?? "") ?? null,
    sentAt: contract.sentAt,
    changedAt: contract.respondedAt ?? contract.updatedAt,
  }));
}

export async function getContract(userId: string, id: string) {
  const contract = await db().userContract.findFirst({ where: { ...received(userId), id } });
  if (!contract) return null;
  const work = contract.relatedWorkId
    ? await db().work.findUnique({ where: { id: contract.relatedWorkId }, select: { title: true } })
    : null;
  return { ...contract, work: work?.title ?? null };
}

/** Sözleşmenin geçmişine bir olay ekler. */
export const recordEvent = (
  transaction: Transaction,
  contractId: string,
  actorId: string,
  eventType: string,
  details?: object,
) =>
  transaction.userContractEvent.create({
    data: { id: randomUUID(), contractId, actorId, eventType, metadata: details && JSON.stringify(details) },
  });

/** Sözleşmenin açıldığını, ilk seferinde, kaydeder. */
export const markViewed = (userId: string, id: string) =>
  db().$transaction(async (transaction) => {
    const now = new Date();
    const { count } = await transaction.userContract.updateMany({
      where: { id, recipientUserId: userId, status: "sent" },
      data: { status: "viewed", viewedAt: now, updatedAt: now },
    });
    if (count > 0) await recordEvent(transaction, id, userId, "viewed");
  });

export type ContractDecision = "accepted" | "rejected";

export const answerContract = (
  { id: userId, displayName, fullName }: User,
  id: string,
  { decision, note }: { decision: ContractDecision; note: string | null },
) =>
  db().$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT id FROM UserContract WHERE id = ${id} FOR UPDATE`;
    const contract = await transaction.userContract.findFirst({ where: { ...received(userId), id } });
    if (!contract) throw new AccountError(contractPage.errors.notFound);
    if (!isAwaiting(contract.status)) throw new AccountError(contractPage.errors.closed);

    const now = new Date();
    const isAccepted = decision === "accepted";
    await transaction.userContract.update({
      where: { id },
      data: {
        status: decision,
        responseNote: note,
        activeKey: null,
        respondedAt: now,
        acceptedAt: isAccepted ? now : null,
        rejectedAt: isAccepted ? null : now,
        viewedAt: contract.viewedAt ?? now,
        updatedAt: now,
      },
    });
    await recordEvent(transaction, id, userId, decision, { responseNote: note });
    if (!contract.sentById) return;
    await transaction.notification.create({
      data: {
        ...contractAnswered(displayName || fullName, isAccepted),
        userId: contract.sentById,
        type: "system",
        relatedEntityType: "user_contract",
        relatedEntityId: id,
      },
    });
  });
