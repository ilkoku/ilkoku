import "server-only";

import { orderDecision as texts, orderNews, type OrderOutcome } from "@/content/admin/commerce";
import type { Prisma } from "@/generated/prisma/client";
import { orderEntity } from "@/lib/commerce/paths";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { closeOrder } from "@/server/commerce/orders";
import type { Transaction } from "@/server/db";
import { orderDecisionLetter } from "@/server/mail/admin-letters";
import type { Envelope } from "@/server/mail/editor-letters";

import { asAdmin, type AdminWork } from "./access";

const orderInclude = {
  work: { select: { title: true } },
  reader: { select: { id: true, email: true, emailVerified: true, fullName: true } },
  payments: { select: { id: true, status: true } },
  refunds: { where: { status: { in: ["requested", "approved", "processing"] } }, select: { id: true } },
} satisfies Prisma.OrderInclude;

/**
 * Siparişi ödemeleriyle birlikte kilitler. Ödeme bildirimi önce ödemeyi, sonra siparişi değiştirdiği
 * için burada da sıra aynıdır; yoksa iki işlem birbirini beklerdi.
 */
async function lockOrder(transaction: Transaction, id: string) {
  await transaction.$queryRaw`SELECT id FROM Payment WHERE orderId = ${id} FOR UPDATE`;
  await transaction.$queryRaw`SELECT id FROM \`Order\` WHERE id = ${id} FOR UPDATE`;
  const order = await transaction.order.findUnique({ where: { id }, include: orderInclude });
  if (!order) throw new AccountError(texts.errors.missing);
  return order;
}

type LockedOrder = Awaited<ReturnType<typeof lockOrder>>;

/** Kararı kayda geçirir ve okura bildirir; adresi doğrulanmışsa gönderilecek mektubu döndürür. */
async function announce(
  { transaction, adminId }: AdminWork,
  { id, orderNo, reader, work }: LockedOrder,
  outcome: OrderOutcome,
  note: string | null,
): Promise<Envelope | null> {
  const { title, message: write } = orderNews[outcome];
  const message = write(work.title);
  await audit(transaction, {
    action: "work_status_changed",
    userId: adminId,
    entity: { type: "Order", id },
    details: { source: `admin_order_${outcome}`, publicId: orderNo, reason: note },
  });
  await transaction.notification.create({
    data: {
      userId: reader.id,
      type: "system",
      title,
      message: note ? `${message} ${texts.noteLabel}: ${note}` : message,
      relatedEntityType: orderEntity,
      relatedEntityId: id,
    },
  });
  if (!reader.emailVerified) return null;
  return { to: reader, letter: orderDecisionLetter({ outcome, orderNo, work: work.title, note }) };
}

/** Ödemesi tamamlanmamış siparişi kapatır; ayrılan kupon hakkı geri döner. */
export const cancelOrder = (id: string, note: string | null) =>
  asAdmin(async (admin) => {
    const { transaction } = admin;
    const order = await lockOrder(transaction, id);
    if (order.status !== "pending_payment") throw new AccountError(texts.errors.changed);

    await transaction.payment.updateMany({
      where: { orderId: id, status: "pending" },
      data: { status: "cancelled", completedAt: new Date() },
    });
    await closeOrder(transaction, id, "cancelled");
    return announce(admin, order, "cancelled", note);
  });

/** Kullanılmış kupon hakkını okura, kullanım sayısını kupona geri verir. */
async function returnCoupon(transaction: Transaction, orderId: string) {
  const redemption = await transaction.couponRedemption.findUnique({ where: { orderId } });
  if (redemption?.status !== "used") return;
  await transaction.couponRedemption.update({ where: { orderId }, data: { status: "refunded" } });
  await transaction.coupon.updateMany({
    where: { id: redemption.couponId, usageCount: { gt: 0 } },
    data: { usageCount: { decrement: 1 } },
  });
}

/**
 * Tamamlanmış siparişin bütününü iade eder: okurun erişimi kapanır, iade deftere yazılır. Tahsil edilen
 * parayı ödeme kuruluşu geri gönderir; bu işlem onun kaydını tutar.
 */
export const refundOrder = (id: string, reason: string) =>
  asAdmin(async (admin) => {
    const { transaction } = admin;
    const order = await lockOrder(transaction, id);
    if (order.status !== "paid") throw new AccountError(texts.errors.changed);

    const { workId, authorId, couponId, finalAmount: amount, currency, refunds } = order;
    const processedAt = new Date();
    const captured = order.payments.find(({ status }) => status === "succeeded");
    await transaction.order.update({ where: { id }, data: { status: "refunded", refundedAt: processedAt } });
    if (captured) await transaction.payment.update({ where: { id: captured.id }, data: { status: "refunded" } });

    const processed = { status: "processed", processedAt } as const;
    const [request] = refunds;
    // Okurun yazdığı gerekçe korunur; yönetimin notu denetim kaydındadır.
    if (request) await transaction.refund.update({ where: { id: request.id }, data: processed });
    else {
      await transaction.refund.create({
        data: { orderId: id, paymentId: captured?.id, amount, currency, reason, ...processed },
      });
    }

    await transaction.workEntitlement.updateMany({
      where: { orderId: id, status: "active" },
      data: { status: "refunded", revokedAt: processedAt },
    });
    await returnCoupon(transaction, id);
    await transaction.financialLedger.create({
      data: { idempotencyKey: `${id}:refund`, entryType: "refund", amount, currency, orderId: id, workId, authorId, couponId },
    });

    const { title, message } = orderNews.author;
    await transaction.notification.create({
      data: { userId: authorId, type: "system", title, message: message(order.work.title) },
    });
    return announce(admin, order, "refunded", reason);
  });

/** Okurun iade talebini geri çevirir; sipariş ve erişim olduğu gibi kalır. */
export const rejectRefund = (id: string, reason: string) =>
  asAdmin(async (admin) => {
    const { transaction } = admin;
    const order = await lockOrder(transaction, id);
    if (order.status !== "paid" || order.refunds.length === 0) throw new AccountError(texts.errors.changed);
    await transaction.refund.updateMany({
      where: { id: { in: order.refunds.map((refund) => refund.id) } },
      data: { status: "rejected", processedAt: new Date() },
    });
    return announce(admin, order, "rejected", reason);
  });
