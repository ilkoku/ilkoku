import "server-only";

import type { balanceFilters, ledgerFilters, LedgerPage, ledgerPageFilters, payoutFilters } from "@/content/admin/finance";
import type { LedgerEntryType, Prisma } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import { inDays } from "@/lib/days";
import { db } from "@/server/db";
import { containing } from "@/server/search";

import { paginate } from "./paging";
import { matchesPerson } from "./people";
import { personSelect } from "./sales";

const pageSize = 30;
const currency = "TRY";

export async function getFinanceOverview() {
  const [entries, balances, payouts] = await Promise.all([
    db().financialLedger.groupBy({ by: ["entryType"], where: { currency }, _sum: { amount: true }, _count: true }),
    db().authorBalance.aggregate({
      where: { currency },
      _sum: { pendingAmount: true, availableAmount: true, processingAmount: true, paidAmount: true },
    }),
    db().payout.count(),
  ]);
  const amounts = new Map(entries.map(({ entryType, _sum }) => [entryType, Number(_sum.amount ?? 0)]));
  const amountOf = (type: LedgerEntryType) => amounts.get(type) ?? 0;
  const { _sum: balance } = balances;

  return {
    gross: amountOf("sale_gross"),
    earnings: amountOf("author_earning"),
    commission: amountOf("platform_commission"),
    campaigns: amountOf("platform_coupon_discount"),
    balance: {
      pending: Number(balance.pendingAmount ?? 0),
      available: Number(balance.availableAmount ?? 0),
      processing: Number(balance.processingAmount ?? 0),
      paid: Number(balance.paidAmount ?? 0),
    },
    entries: entries.reduce((sum, { _count }) => sum + _count, 0),
    payouts,
  };
}

const matchesEntry = (query: string): Prisma.FinancialLedgerWhereInput[] => [
  ...containing(query).flatMap((text) => [
    { order: { is: { orderNo: text } } },
    { work: { is: { title: text } } },
    { coupon: { is: { code: text } } },
  ]),
  { author: { is: matchesPerson(query) } },
];

async function findEntries(where: Prisma.FinancialLedgerWhereInput, page: number, size: number) {
  return paginate(
    page,
    size,
    () => db().financialLedger.count({ where }),
    (slice) =>
      db().financialLedger.findMany({
        where,
        orderBy: { createdAt: "desc" },
        ...slice,
        include: {
          order: { select: { orderNo: true, finalAmount: true, authorEarningBaseAmount: true } },
          work: { select: { title: true } },
          author: personSelect,
          coupon: { select: { code: true, owner: true } },
          payout: { select: { status: true, reference: true } },
        },
      }),
  );
}

export const getEntries = (
  { arama, tur, baslangic, bitis }: FilterValues<typeof ledgerFilters>,
  page: number,
  size = pageSize,
) =>
  findEntries(
    { entryType: tur, createdAt: inDays(baslangic, bitis), OR: arama ? matchesEntry(arama) : undefined },
    page,
    size,
  );

const pageType = {
  commission: "platform_commission",
  earnings: "author_earning",
  campaigns: "platform_coupon_discount",
} as const satisfies Record<LedgerPage, LedgerEntryType>;

/** Tek türdeki hareketler ve arama sonucunun tamamının toplamı. */
export async function getEntriesOf(
  kind: LedgerPage,
  { arama, baslangic, bitis }: FilterValues<typeof ledgerPageFilters>,
  page: number,
  size = pageSize,
) {
  const where = {
    entryType: pageType[kind],
    currency,
    createdAt: inDays(baslangic, bitis),
    OR: arama ? matchesEntry(arama) : undefined,
  };
  const [list, total] = await Promise.all([
    findEntries(where, page, size),
    db().financialLedger.aggregate({ where, _sum: { amount: true } }),
  ]);
  return { list, total: Number(total._sum.amount ?? 0) };
}

export async function getBalances({ arama }: FilterValues<typeof balanceFilters>, page: number) {
  const where: Prisma.AuthorBalanceWhereInput = { currency, author: { is: matchesPerson(arama) } };
  return paginate(
    page,
    pageSize,
    () => db().authorBalance.count({ where }),
    (slice) =>
      db().authorBalance.findMany({ where, orderBy: { updatedAt: "desc" }, ...slice, include: { author: personSelect } }),
  );
}

export async function getPayoutRecords(
  { arama, durum, baslangic, bitis }: FilterValues<typeof payoutFilters>,
  page: number,
  size = pageSize,
) {
  const where: Prisma.PayoutWhereInput = {
    status: durum,
    createdAt: inDays(baslangic, bitis),
    OR: arama
      ? [...containing(arama).flatMap((text) => [{ reference: text }, { method: text }]), { author: { is: matchesPerson(arama) } }]
      : undefined,
  };
  return paginate(
    page,
    size,
    () => db().payout.count({ where }),
    (slice) =>
      db().payout.findMany({
        where,
        orderBy: { createdAt: "desc" },
        ...slice,
        include: { author: personSelect, _count: { select: { ledgerEntries: true } } },
      }),
  );
}

const shownPerCheck = 50;
const paid = { status: "paid" } as const;
const has = (entryType: LedgerEntryType) => ({ some: { entryType } });

/** Ödenmiş siparişlerin eksik kalan kayıtları. */
const checks = {
  noGross: { ...paid, NOT: { financialLedgerEntries: has("sale_gross") } },
  noAccess: { ...paid, OR: [{ entitlement: { is: null } }, { entitlement: { is: { status: { not: "active" } } } }] },
  noEarning: { ...paid, authorEarningBaseAmount: { gt: 0 }, NOT: { financialLedgerEntries: has("author_earning") } },
} satisfies Record<string, Prisma.OrderWhereInput>;

export type ReconciliationCheck = keyof typeof checks;

export async function getReconciliation() {
  const runCheck = async (where: Prisma.OrderWhereInput) => {
    const [total, orders] = await Promise.all([
      db().order.count({ where }),
      db().order.findMany({
        where,
        orderBy: { paidAt: "desc" },
        take: shownPerCheck,
        select: { id: true, orderNo: true, finalAmount: true, paidAt: true },
      }),
    ]);
    return { total, orders };
  };
  const [orders, gross, access, payments, pendingOrders, pendingPayments, noGross, noAccess, noEarning] = await Promise.all([
    db().order.count({ where: paid }),
    db().financialLedger.count({ where: { entryType: "sale_gross" } }),
    db().workEntitlement.count({ where: { status: "active" } }),
    db().payment.count({ where: { status: "succeeded" } }),
    db().order.count({ where: { status: "pending_payment" } }),
    db().payment.count({ where: { status: "pending" } }),
    runCheck(checks.noGross),
    runCheck(checks.noAccess),
    runCheck(checks.noEarning),
  ]);
  return {
    counts: { paid: orders, gross, access, payments, pendingOrders, pendingPayments },
    checks: { noGross, noAccess, noEarning } satisfies Record<ReconciliationCheck, unknown>,
  };
}
