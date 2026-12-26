import "server-only";

import type { LedgerEntryType } from "@/generated/prisma/client";
import { db } from "@/server/db";

const currency = "TRY";
const listLimit = 100;

type Totals = Record<LedgerEntryType, number>;

const emptyTotals = (): Totals => ({
  sale_gross: 0,
  author_coupon_discount: 0,
  platform_coupon_discount: 0,
  payment_provider_fee: 0,
  platform_commission: 0,
  author_earning: 0,
  refund: 0,
  tax_withholding: 0,
  adjustment: 0,
  payout: 0,
});

export async function getBalance(authorId: string) {
  const balance = await db().authorBalance.findUnique({ where: { authorId_currency: { authorId, currency } } });
  return {
    pending: Number(balance?.pendingAmount ?? 0),
    available: Number(balance?.availableAmount ?? 0),
    processing: Number(balance?.processingAmount ?? 0),
    paid: Number(balance?.paidAmount ?? 0),
  };
}

/** Muhasebe defterindeki kayıtların toplamı: bütün eserler ve eser eser. Oranlar burada yeniden hesaplanmaz. */
export async function getIncome(authorId: string) {
  const entries = await db().financialLedger.groupBy({
    by: ["workId", "entryType"],
    where: { authorId, currency },
    _sum: { amount: true },
  });
  const total = emptyTotals();
  const byWork = new Map<string | null, Totals>();
  for (const { workId, entryType, _sum } of entries) {
    const work = byWork.get(workId) ?? emptyTotals();
    byWork.set(workId, work);
    work[entryType] += Number(_sum.amount ?? 0);
    total[entryType] += Number(_sum.amount ?? 0);
  }

  const works = await db().work.findMany({
    where: { authorId, status: { not: "archived" }, saleConfiguration: { is: { saleModel: "paid" } } },
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      saleConfiguration: { select: { priceAmount: true, priceTaxTreatment: true } },
      commerceOrders: { where: { status: "paid" }, select: { finalAmount: true } },
    },
  });

  return {
    total,
    works: works.map(({ id, title, saleConfiguration: sale, commerceOrders: orders }) => ({
      id,
      title,
      price: Number(sale?.priceAmount ?? 0),
      isNetPrice: sale?.priceTaxTreatment === "net_plus_vat",
      sold: orders.filter(({ finalAmount }) => finalAmount > 0).length,
      free: orders.filter(({ finalAmount }) => finalAmount === BigInt(0)).length,
      totals: byWork.get(id) ?? emptyTotals(),
    })),
  };
}

export async function getOrders(authorId: string) {
  const orders = await db().order.findMany({
    where: { authorId, status: { in: ["paid", "refunded"] } },
    orderBy: { createdAt: "desc" },
    take: listLimit,
    include: { work: { select: { title: true } }, commissionRateSnapshot: true },
  });
  return orders.map(({ work, commissionRateSnapshot: commission, ...order }) => ({
    id: order.id,
    number: order.orderNo,
    work: work.title,
    date: order.paidAt ?? order.refundedAt,
    isRefunded: order.status === "refunded",
    original: Number(order.originalAmount),
    discount: Number(order.discountAmount),
    final: Number(order.finalAmount),
    base: Number(order.authorEarningBaseAmount),
    commission: commission && { points: commission.commissionRateBps, source: commission.source },
    coupon: order.couponOwnerSnapshot,
  }));
}

export async function getPayouts(authorId: string) {
  const payouts = await db().payout.findMany({
    where: { authorId, currency },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: listLimit,
  });
  return payouts.map((payout) => ({ ...payout, amount: Number(payout.amount) }));
}
