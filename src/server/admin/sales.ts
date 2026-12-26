import "server-only";

import type { entitlementFilters, orderFilters, paymentFilters, refundFilters } from "@/content/admin/commerce";
import type { Prisma } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import { inDays } from "@/lib/days";
import { authorAgreementCode } from "@/server/commerce/agreement";
import { isCheckoutEnabled, paymentChannels } from "@/server/commerce/checkout";
import { currentSeller, sellableWork } from "@/server/commerce/seller";
import { isPlaceholder, readerTermsCode } from "@/server/contracts/reader-terms";
import { db } from "@/server/db";
import { containing } from "@/server/search";

import { paginate } from "./paging";
import { matchesPerson } from "./people";

const pageSize = 30;
const newest = { orderBy: { createdAt: "desc" } } as const;
export const personSelect = { select: { publicId: true, displayName: true, fullName: true } } as const;
const orderParties = { orderNo: true, status: true, work: { select: { title: true } }, reader: personSelect } as const;

/** Duruma göre kayıt sayıları; hiç kaydı olmayan durum sıfırdır. */
function toCounts<Status extends string>(groups: { status: Status; _count: number }[]) {
  const counts = new Map(groups.map(({ status, _count }) => [status, _count]));
  return {
    total: groups.reduce((sum, { _count }) => sum + _count, 0),
    of: (status: Status) => counts.get(status) ?? 0,
  };
}

export async function countOrders() {
  const groups = await db().order.groupBy({ by: ["status"], _count: true });
  return toCounts(groups);
}

export async function countPayments() {
  const groups = await db().payment.groupBy({ by: ["status"], _count: true });
  return toCounts(groups);
}

export async function countRefunds() {
  const groups = await db().refund.groupBy({ by: ["status"], _count: true });
  return toCounts(groups);
}

export async function countEntitlements() {
  const groups = await db().workEntitlement.groupBy({ by: ["status"], _count: true });
  return toCounts(groups);
}

export async function getSalesOverview() {
  const [orders, payments, refunds, entitlements, coupons] = await Promise.all([
    db().order.count(),
    db().payment.count(),
    db().refund.count(),
    db().workEntitlement.count({ where: { status: "active" } }),
    db().coupon.count({ where: { owner: "platform", status: "active" } }),
  ]);
  return { orders, payments, refunds, entitlements, coupons, isOpen: isCheckoutEnabled(), channels: paymentChannels };
}

/** Sipariş numarası, eser ya da okur; yazarla arama yalnız sipariş listesindedir. */
const matchesOrder = (query: string): Prisma.OrderWhereInput[] => [
  ...containing(query).flatMap((text) => [{ orderNo: text }, { work: { is: { title: text } } }]),
  { reader: { is: matchesPerson(query) } },
];

export async function getOrders({ arama, durum, baslangic, bitis }: FilterValues<typeof orderFilters>, page: number, size = pageSize) {
  const where: Prisma.OrderWhereInput = {
    status: durum,
    createdAt: inDays(baslangic, bitis),
    OR: arama ? [...matchesOrder(arama), { author: { is: matchesPerson(arama) } }] : undefined,
  };
  return paginate(
    page,
    size,
    () => db().order.count({ where }),
    (slice) =>
      db().order.findMany({
        where,
        ...newest,
        ...slice,
        include: {
          work: { select: { title: true } },
          reader: personSelect,
          author: personSelect,
          entitlement: { select: { status: true } },
          consent: { select: { documentVersion: true, acceptedAt: true } },
          _count: { select: { payments: true, refunds: true } },
        },
      }),
  );
}

export async function getPayments({ arama, durum, baslangic, bitis }: FilterValues<typeof paymentFilters>, page: number, size = pageSize) {
  const where: Prisma.PaymentWhereInput = {
    status: durum,
    createdAt: inDays(baslangic, bitis),
    OR: arama
      ? [
          ...containing(arama).flatMap((text) => [{ provider: text }, { providerTransactionId: text }]),
          { order: { is: { OR: matchesOrder(arama) } } },
        ]
      : undefined,
  };
  return paginate(
    page,
    size,
    () => db().payment.count({ where }),
    (slice) =>
      db().payment.findMany({
        where,
        ...newest,
        ...slice,
        include: { order: { select: orderParties }, _count: { select: { refunds: true } } },
      }),
  );
}

/** Para tahsil edilmeden tamamlanan siparişler ödeme kaydı oluşturmaz; ayrıca gösterilir. */
export async function getFreeOrders() {
  const where = { status: "paid", finalAmount: 0 } as const;
  const [total, orders] = await Promise.all([
    db().order.count({ where }),
    db().order.findMany({
      where,
      orderBy: { paidAt: "desc" },
      take: 10,
      select: { id: true, orderNo: true, paidAt: true, work: { select: { title: true } } },
    }),
  ]);
  return { total, orders };
}

export async function getRefunds({ arama, durum, baslangic, bitis }: FilterValues<typeof refundFilters>, page: number, size = pageSize) {
  const where: Prisma.RefundWhereInput = {
    status: durum,
    createdAt: inDays(baslangic, bitis),
    OR: arama
      ? [
          ...containing(arama).flatMap((text) => [{ reason: text }, { payment: { is: { provider: text } } }]),
          { order: { is: { OR: matchesOrder(arama) } } },
        ]
      : undefined,
  };
  return paginate(
    page,
    size,
    () => db().refund.count({ where }),
    (slice) =>
      db().refund.findMany({ where, ...newest, ...slice, include: { order: { select: orderParties }, payment: true } }),
  );
}

const sources = {
  // Kuponla alınan eserin kaydı satın almadır; kuponu siparişte yazar.
  coupon: {
    OR: [{ source: "coupon" }, { source: "purchase", order: { is: { couponCodeSnapshot: { not: null } } } }],
  },
  purchase: {
    source: "purchase",
    OR: [{ orderId: null }, { order: { is: { couponCodeSnapshot: null } } }],
  },
  admin: { source: "admin" },
  promotion: { source: "promotion" },
} satisfies Record<string, Prisma.WorkEntitlementWhereInput>;

export async function getEntitlements({ arama, durum, kaynak, baslangic, bitis }: FilterValues<typeof entitlementFilters>, page: number) {
  const where: Prisma.WorkEntitlementWhereInput = {
    status: durum,
    grantedAt: inDays(baslangic, bitis),
    AND: [
      kaynak ? sources[kaynak] : {},
      arama
        ? {
            OR: [
              ...containing(arama).flatMap((text) => [
                { work: { is: { title: text } } },
                { order: { is: { orderNo: text } } },
              ]),
              { reader: { is: matchesPerson(arama) } },
            ],
          }
        : {},
    ],
  };
  const entitlements = await paginate(
    page,
    pageSize,
    () => db().workEntitlement.count({ where }),
    (slice) =>
      db().workEntitlement.findMany({
        where,
        orderBy: { grantedAt: "desc" },
        ...slice,
        include: {
          reader: personSelect,
          work: { select: { title: true, slug: true, saleConfiguration: { select: { saleModel: true, status: true } } } },
          order: { select: { orderNo: true, status: true, finalAmount: true, couponCodeSnapshot: true } },
        },
      }),
  );
  return {
    ...entitlements,
    rows: entitlements.rows.map((row) => ({
      ...row,
      source: row.source === "purchase" && row.order?.couponCodeSnapshot ? ("coupon" as const) : row.source,
    })),
  };
}

export async function getSalesReadiness() {
  const zeroWork = {
    ...sellableWork,
    visibility: "public",
    saleConfiguration: { is: { saleModel: "paid", status: "ready", priceAmount: 0 } },
  } satisfies Prisma.WorkWhereInput;
  const [works, sold, terms, agreement] = await Promise.all([
    db().work.count({ where: zeroWork }),
    db().work.count({ where: { ...zeroWork, sellerAssignments: { some: currentSeller(new Date()) } } }),
    db().contractTemplate.findUnique({ where: { code: readerTermsCode } }),
    db().contractTemplate.findUnique({ where: { code: authorAgreementCode } }),
  ]);
  const isInForce = (template: typeof terms) => template?.active === true && template.lifecycleStatus === "active";
  const isPlaceholderText = terms !== null && isPlaceholder(terms.body);
  const hasTerms = isInForce(terms) && !isPlaceholderText;
  const isOpen = isCheckoutEnabled();
  const hasChannel = paymentChannels.some(({ isReady }) => isReady);

  return {
    zero: { works, sold, isReady: sold > 0 && hasTerms },
    terms: terms && { ...terms, isPlaceholder: isPlaceholderText },
    hasTerms,
    agreement,
    isOpen,
    hasChannel,
    isPaidReady: isOpen && hasChannel && hasTerms && isInForce(agreement),
  };
}
