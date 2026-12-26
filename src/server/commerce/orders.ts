import "server-only";

import { randomUUID } from "node:crypto";

import { orderNotice, saleNotice } from "@/content/checkout";
import type { LedgerEntryType } from "@/generated/prisma/client";
import { orderEntity } from "@/lib/commerce/paths";
import { serviceFee, vat } from "@/lib/commerce/money";
import type { Quote } from "@/lib/commerce/quote";
import type { ReaderTerms } from "@/server/contracts/reader-terms";
import type { Transaction } from "@/server/db";

import type { Offer } from "./offer";
import { latestRule, resolveRate } from "./rates";
import type { RedeemableCoupon } from "./redemption";

type NewOrder = {
  readerId: string;
  offer: Offer & { seller: NonNullable<Offer["seller"]> };
  quote: Quote;
  coupon: RedeemableCoupon | null;
  terms: ReaderTerms;
  visitor: { ip: string | null; userAgent: string | null };
};

const createOrderNo = () => `ILK-${randomUUID().replaceAll("-", "").slice(0, 20).toUpperCase()}`;

/**
 * Siparişi ödeme bekler halde açar. Fiyat, komisyon, satıcı ve okurun onayı o anki halleriyle siparişe
 * yazılır; sonradan yapılan değişiklikler bu siparişi etkilemez.
 */
export async function placeOrder(transaction: Transaction, { readerId, offer, quote, coupon, terms, visitor }: NewOrder) {
  const { id: workId, authorId, seller } = offer;
  const [workRule] = await transaction.authorCommissionRateEvent.findMany({ where: { authorId, workId }, ...latestRule() });
  const [authorRule] = await transaction.authorCommissionRateEvent.findMany({
    where: { authorId, workId: null },
    ...latestRule(),
  });
  const commission = resolveRate(workRule, authorRule);
  const rule = { work: workRule, author: authorRule, general: null }[commission.source];

  return transaction.order.create({
    data: {
      orderNo: createOrderNo(),
      status: "pending_payment",
      readerId,
      workId,
      authorId,
      originalAmount: quote.gross,
      discountAmount: quote.discounted,
      finalAmount: quote.total,
      authorEarningBaseAmount: quote.earningBase,
      couponId: coupon?.id,
      couponCodeSnapshot: coupon?.code,
      couponOwnerSnapshot: coupon?.owner,
      discountTypeSnapshot: coupon?.type,
      discountValueSnapshot: coupon?.value,
      commissionRateSnapshot: {
        create: {
          commissionRateBps: commission.points,
          serviceFeeRateBps: serviceFee,
          source: commission.source,
          sourceEventId: rule?.id,
        },
      },
      priceQuoteSnapshot:
        quote.tax === null
          ? undefined
          : {
              create: {
                taxTreatment: "net_plus_vat",
                vatRateBasisPoints: vat,
                listNetAmount: quote.listed,
                listVatAmount: quote.tax,
                listGrossAmount: quote.gross,
                discountGrossAmount: quote.discounted,
                payableGrossAmount: quote.total,
              },
            },
      legalSnapshot: { create: seller },
      consent: {
        create: {
          readerId,
          documentVersion: terms.version,
          documentHash: terms.hash,
          ipAddress: visitor.ip,
          userAgent: visitor.userAgent,
        },
      },
      couponRedemption: coupon ? { create: { couponId: coupon.id, readerId, discountAmount: quote.discounted } } : undefined,
    },
    select: { id: true, orderNo: true, finalAmount: true, currency: true },
  });
}

/** Ödenen ya da 0 TL'ye tamamlanan siparişi kapatır: kuponu kullanır, eseri okura açar, satışı deftere yazar. */
export async function completeOrder(transaction: Transaction, orderId: string) {
  const now = new Date();
  const { couponRedemption: redemption, work, ...order } = await transaction.order.update({
    where: { id: orderId },
    data: { status: "paid", paidAt: now },
    include: { couponRedemption: true, work: { select: { title: true } } },
  });

  if (redemption) {
    await transaction.couponRedemption.update({ where: { orderId }, data: { status: "used", redeemedAt: now } });
    await transaction.coupon.update({ where: { id: redemption.couponId }, data: { usageCount: { increment: 1 } } });
  }

  const { readerId, workId, authorId, couponId, currency } = order;
  const access = { orderId, source: "purchase", status: "active", grantedAt: now, revokedAt: null } as const;
  await transaction.workEntitlement.upsert({
    where: { readerId_workId: { readerId, workId } },
    create: { readerId, workId, ...access },
    update: access,
  });

  await transaction.notification.create({
    data: {
      userId: readerId,
      type: "system",
      title: orderNotice.title,
      message: orderNotice.message(work.title),
      relatedEntityType: orderEntity,
      relatedEntityId: orderId,
    },
  });

  // Satıcı yazardır; satışını kendisi bakmadan öğrenir.
  await transaction.notification.create({
    data: { userId: authorId, type: "system", title: saleNotice.title, message: saleNotice.message(work.title) },
  });

  const entry = (entryType: LedgerEntryType, amount: bigint) => ({
    idempotencyKey: `${orderId}:${entryType}`,
    entryType,
    amount,
    currency,
    orderId,
    workId,
    authorId,
    couponId,
  });
  const discountType = order.couponOwnerSnapshot === "platform" ? "platform_coupon_discount" : "author_coupon_discount";
  await transaction.financialLedger.createMany({
    data: [
      entry("sale_gross", order.originalAmount),
      ...(order.discountAmount > 0 ? [entry(discountType, order.discountAmount)] : []),
    ],
  });
}

/** Ödenmeyen siparişi kapatır ve ayrılan kupon hakkını geri verir. */
export async function closeOrder(transaction: Transaction, orderId: string, status: "failed" | "cancelled") {
  const now = new Date();
  await transaction.order.update({
    where: { id: orderId },
    data: { status, cancelledAt: status === "cancelled" ? now : null },
  });
  await transaction.couponRedemption.updateMany({
    where: { orderId, status: "reserved" },
    data: { status: "released", releasedAt: now },
  });
}
