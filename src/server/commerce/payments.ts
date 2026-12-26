import "server-only";

import { after } from "next/server";

import { db, type Transaction } from "@/server/db";

import { mailOrder } from "./order-notice";
import { closeOrder, completeOrder } from "./orders";
import type { PaymentNotice } from "./payment-providers";

/** Aynı ödemeye aynı anda gelen iki bildirim sırayla işlensin diye kaydı kilitler. */
async function lockPayment(transaction: Transaction, paymentId: string) {
  await transaction.$queryRaw`SELECT id FROM Payment WHERE id = ${paymentId} FOR UPDATE`;
  return transaction.payment.findUniqueOrThrow({ where: { id: paymentId } });
}

type NoticeProblem = "payment_not_found" | "amount_mismatch" | "state_conflict";
export type NoticeResult = { ok: true; status: PaymentNotice["outcome"] } | { ok: false; reason: NoticeProblem };

/**
 * Doğrulanmış ödeme bildirimini işler. Aynı bildirimin yinelenmesi zararsızdır. Beklenenden farklı tutar
 * ya da kapanmış siparişe gelen ödeme okura erişim açmaz; elle incelensin diye ödeme kaydına yazılır.
 */
export async function applyNotice(provider: string, notice: PaymentNotice): Promise<NoticeResult> {
  const { transactionId: providerTransactionId, amount, currency, outcome, failure } = notice;
  const found = await db().payment.findUnique({
    where: { provider_providerTransactionId: { provider, providerTransactionId } },
    select: { id: true },
  });
  if (!found) return { ok: false, reason: "payment_not_found" };

  return db().$transaction(async (transaction) => {
    const payment = await lockPayment(transaction, found.id);
    if (payment.status === outcome) return { ok: true, status: outcome };

    const refuse = async (reason: NoticeProblem, failureMessage: string): Promise<NoticeResult> => {
      await transaction.payment.update({
        where: { id: payment.id },
        data: { failureCode: reason.toUpperCase(), failureMessage },
      });
      return { ok: false, reason };
    };
    if (payment.status !== "pending") return refuse("state_conflict", `Kapanmış ödemeye "${outcome}" bildirimi geldi.`);
    if (payment.amount !== amount || payment.currency !== currency) {
      const expected = `${payment.amount} ${payment.currency}`;
      return refuse("amount_mismatch", `Beklenen ${expected}, bildirilen ${amount} ${currency}.`);
    }

    await transaction.payment.update({
      where: { id: payment.id },
      data: {
        status: outcome,
        failureCode: failure?.code ?? null,
        failureMessage: failure?.message.slice(0, 500) ?? null,
        completedAt: new Date(),
      },
    });
    if (outcome === "succeeded") {
      await completeOrder(transaction, payment.orderId);
      after(() => mailOrder(payment.orderId));
    } else await closeOrder(transaction, payment.orderId, outcome);
    return { ok: true, status: outcome };
  });
}

/** Ödemeyi sonuç beklemeden kapatır: kuruluşa ulaşılamadığında ya da okur vazgeçtiğinde. */
export const abandonPayment = (paymentId: string, status: "failed" | "cancelled", failure?: PaymentNotice["failure"]) =>
  db().$transaction(async (transaction) => {
    const payment = await lockPayment(transaction, paymentId);
    if (payment.status !== "pending") return;
    await transaction.payment.update({
      where: { id: paymentId },
      data: { status, failureCode: failure?.code, failureMessage: failure?.message, completedAt: new Date() },
    });
    await closeOrder(transaction, payment.orderId, status);
  });
