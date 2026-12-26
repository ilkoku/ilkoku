import "server-only";

import { orderPage, orderStatus } from "@/content/checkout";
import type { OrderStatus, RefundStatus, User } from "@/generated/prisma/client";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";
import { findContactMessage, type ContactMessage } from "@/server/site/contact";

const { cancel: texts } = orderPage;

/** Ödeme bekleyen siparişten okur kendisi vazgeçer; talep yalnız tamamlanmış sipariş içindir. */
export const canAskRefund = (status: OrderStatus) => status === "paid";

export type RefundAnswer = { status: RefundStatus; at: Date };

/** Siparişin son iade talebi. Eski talepler iade kaydı değil, iletişim mesajı olarak saklanmıştır. */
export async function findRefundRequest(user: Pick<User, "id" | "email">, orderNo: string): Promise<RefundAnswer | null> {
  const refund = await db().refund.findFirst({
    where: { order: { is: { orderNo, readerId: user.id } } },
    orderBy: { createdAt: "desc" },
    select: { status: true, createdAt: true },
  });
  if (refund) return { status: refund.status, at: refund.createdAt };
  const messageAt = await findContactMessage(user.email, texts.subject(orderNo));
  return messageAt && { status: "requested", at: messageAt };
}

/**
 * Talebi yönetimin karar vereceği iade kaydı olarak açar; siparişin durumunu değiştirmez.
 * Destek ekibine gidecek mesajı döndürür.
 */
export async function requestRefund(user: User, orderNo: string, reason: string): Promise<ContactMessage> {
  if (await findRefundRequest(user, orderNo)) throw new AccountError(texts.repeated);

  return db().$transaction(async (transaction) => {
    // Talep iki sekmeden gönderilse de siparişe tek kayıt açılır.
    await transaction.$queryRaw`SELECT id FROM \`Order\` WHERE orderNo = ${orderNo} FOR UPDATE`;
    const order = await transaction.order.findFirst({
      where: { readerId: user.id, orderNo },
      select: {
        id: true,
        status: true,
        finalAmount: true,
        currency: true,
        work: { select: { title: true } },
        payments: { where: { status: "succeeded" }, select: { id: true } },
        _count: { select: { refunds: true } },
      },
    });
    if (!order || !canAskRefund(order.status)) throw new AccountError(texts.unavailable);
    if (order._count.refunds > 0) throw new AccountError(texts.repeated);

    await transaction.refund.create({
      data: {
        orderId: order.id,
        paymentId: order.payments.at(0)?.id,
        amount: order.finalAmount,
        currency: order.currency,
        reason,
      },
    });
    return {
      name: user.fullName,
      email: user.email,
      subject: texts.subject(orderNo),
      message: texts.body(order.work.title, orderStatus[order.status], reason),
    };
  });
}
