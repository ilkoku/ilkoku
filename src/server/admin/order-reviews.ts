import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { reviewOrder } from "@/lib/commerce/order-review";
import { getChosenDocument } from "@/server/commerce/sale-document";
import { db } from "@/server/db";

import { paginate } from "./paging";
import { personSelect } from "./sales";

/** Siparişin mali denetiminde kullanılan bütün kayıtlar. */
export const reviewInclude = {
  work: { select: { id: true, title: true } },
  reader: personSelect,
  author: {
    select: {
      ...personSelect.select,
      taxReviewsAsWriter: { select: { documentKind: true, decision: true, validUntil: true, reviewedAt: true } },
    },
  },
  payments: { select: { status: true, amount: true } },
  refunds: { orderBy: { createdAt: "desc" }, select: { status: true, reason: true, createdAt: true } },
  entitlement: { select: { status: true } },
  financialLedgerEntries: { select: { entryType: true, amount: true } },
  legalSnapshot: { select: { sellerMode: true, sellerName: true } },
  priceQuoteSnapshot: true,
  commissionRateSnapshot: true,
} satisfies Prisma.OrderInclude;

export async function getOrderReview(orderNo: string) {
  const order = await db().order.findUnique({ where: { orderNo }, include: reviewInclude });
  if (!order) return null;
  return { order, review: reviewOrder(order), chosenDocument: await getChosenDocument(db(), order.work.id) };
}

export const getRecentOrders = (page: number) =>
  paginate(
    page,
    30,
    () => db().order.count(),
    (slice) =>
      db().order.findMany({
        orderBy: { createdAt: "desc" },
        ...slice,
        select: {
          id: true,
          orderNo: true,
          status: true,
          finalAmount: true,
          createdAt: true,
          work: { select: { title: true } },
        },
      }),
  );
