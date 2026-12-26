import { dayCloseTables, dayCloseTexts as texts, type DayCloseTable } from "@/content/admin/day-close";
import { ledgerType, orderIssue, taxDocument } from "@/content/admin/finance";
import { orderStatus } from "@/content/admin/commerce";
import type { LedgerEntryType } from "@/generated/prisma/client";
import { toCsv } from "@/lib/csv";

import { priceInput } from "./money";
import { matchesLedger, matchesPayment, reviewOrder, type ReviewedOrder } from "./order-review";

const turkishTime = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Istanbul",
  dateStyle: "short",
  timeStyle: "medium",
});

export type DayCloseOrder = ReviewedOrder & {
  orderNo: string;
  couponCodeSnapshot: string | null;
  work: { title: string };
  author: { publicId: string };
};

export type DayCloseRefund = {
  id: string;
  amount: bigint;
  processedAt: Date | null;
  order: {
    orderNo: string;
    paidAt: Date | null;
    finalAmount: bigint;
    refunds: { amount: bigint; processedAt: Date | null }[];
    financialLedgerEntries: { entryType: LedgerEntryType; amount: bigint }[];
  };
};

export type DayCloseEntry = {
  id: string;
  entryType: LedgerEntryType;
  amount: bigint;
  createdAt: Date;
  order: { orderNo: string } | null;
  author: { publicId: string } | null;
};

type DayCloseInput = { end: Date; orders: DayCloseOrder[]; refunds: DayCloseRefund[]; entries: DayCloseEntry[] };
type Row = string[];

const lira = (minor: number | bigint) => priceInput(Number(minor));
const time = (date: Date | null) => (date ? turkishTime.format(date) : "");
const sum = (amounts: (number | bigint)[]) => amounts.reduce<number>((total, amount) => total + Number(amount), 0);
const absolute = (amount: bigint) => (amount < 0 ? -amount : amount);

function findRefundIssues({ amount, processedAt, order }: DayCloseRefund, refunded: number) {
  const { refundIssues: issues } = texts;
  const isBooked = order.financialLedgerEntries.some(
    (entry) => entry.entryType === "refund" && absolute(entry.amount) === amount,
  );
  return [
    ...(order.paidAt ? [] : [issues.unpaid]),
    ...(order.paidAt && processedAt && processedAt < order.paidAt ? [issues.early] : []),
    ...(refunded > Number(order.finalAmount) ? [issues.excess] : []),
    ...(isBooked ? [] : [issues.ledger]),
  ];
}

const documentName = (kind: keyof typeof taxDocument | null) => (kind ? taxDocument[kind] : texts.noDocument);

function orderRow(order: DayCloseOrder, { documentKind, issues, isFree }: ReturnType<typeof reviewOrder>): Row {
  const { priceQuoteSnapshot: quote, commissionRateSnapshot: rate } = order;
  return [
    order.orderNo,
    time(order.paidAt),
    orderStatus[order.status].label,
    order.author.publicId,
    order.work.title,
    texts.sellers[order.legalSnapshot?.sellerMode ?? "unknown"],
    lira(order.originalAmount),
    lira(order.discountAmount),
    lira(order.finalAmount),
    quote ? lira(quote.listNetAmount) : "",
    quote ? lira(quote.listVatAmount) : "",
    rate ? lira(rate.commissionRateBps) : "",
    documentName(documentKind),
    order.couponCodeSnapshot ?? "",
    issues.length > 0 ? texts.review : isFree ? texts.free : texts.passed,
  ];
}

/** Bir günün muhasebe tabloları. Yalnız kayıtları okur; eksik ya da tutarsız sipariş ön hesaba girmez. */
export function buildDayClose({ end, orders, refunds, entries }: DayCloseInput): Record<DayCloseTable, Row[]> {
  const reviewed = orders.map((order) => ({ order, review: reviewOrder(order) }));
  const settled = reviewed.flatMap(({ order, review: { settlement, documentKind } }) =>
    settlement ? [{ order, settlement, document: documentName(documentKind) }] : [],
  );
  const checkedRefunds = refunds.map((refund) => {
    const refunded = sum(
      refund.order.refunds.filter(({ processedAt }) => processedAt && processedAt < end).map(({ amount }) => amount),
    );
    return { refund, refunded, issues: findRefundIssues(refund, refunded) };
  });

  const byAuthor = Map.groupBy(settled, ({ order, document }) => `${order.author.publicId}\n${document}`);
  const byType = Map.groupBy(entries, ({ entryType }) => entryType);
  const free = reviewed.filter(({ review }) => review.isFree);

  return {
    orders: reviewed.map(({ order, review }) => orderRow(order, review)),
    preparation: settled.map(({ order, settlement, document }) => [
      order.orderNo,
      time(order.paidAt),
      order.author.publicId,
      order.work.title,
      document,
      lira(settlement.total),
      lira(settlement.net),
      lira(settlement.vat),
      lira(settlement.commission),
      lira(settlement.royalty),
      lira(settlement.invoiceVat),
      lira(settlement.service),
      lira(settlement.serviceVat),
      lira(settlement.withholding),
      lira(settlement.payment),
    ]),
    authors: [...byAuthor.values()].map((group) => {
      const total = (field: "total" | "net" | "commission" | "royalty" | "payment") =>
        lira(sum(group.map(({ settlement }) => settlement[field])));
      return [
        group[0].order.author.publicId,
        group[0].document,
        String(group.length),
        total("total"),
        total("net"),
        total("commission"),
        total("royalty"),
        total("payment"),
      ];
    }),
    ledger: entries.map(({ id, createdAt, entryType, order, author, amount }) => [
      id,
      time(createdAt),
      ledgerType[entryType],
      order?.orderNo ?? "",
      author?.publicId ?? "",
      lira(amount),
    ]),
    refunds: checkedRefunds.map(({ refund: { id, processedAt, amount, order }, refunded, issues }) => [
      id,
      time(processedAt),
      order.orderNo,
      time(order.paidAt),
      lira(order.finalAmount),
      lira(amount),
      lira(refunded),
      issues.length > 0 ? texts.review : texts.passed,
    ]),
    reconciliation: orders.map((order) => [
      order.orderNo,
      lira(order.originalAmount),
      lira(
        sum(order.financialLedgerEntries.filter(({ entryType }) => entryType === "sale_gross").map(({ amount }) => amount)),
      ),
      lira(order.finalAmount),
      lira(
        sum(
          order.payments.filter(({ status }) => status === "succeeded" || status === "refunded").map(({ amount }) => amount),
        ),
      ),
      matchesLedger(order) ? texts.matches : texts.mismatch,
      matchesPayment(order) ? texts.matches : texts.mismatch,
    ]),
    summary: [
      [texts.summary.sales, String(orders.length), lira(sum(orders.map(({ finalAmount }) => finalAmount)))],
      [texts.summary.passed, String(settled.length), lira(sum(settled.map(({ settlement }) => settlement.total)))],
      [texts.summary.free, String(free.length), lira(0)],
      [texts.summary.refunds, String(refunds.length), lira(sum(refunds.map(({ amount }) => amount)))],
      ...[...byType].map(([type, group]) => [
        texts.summary.entry(ledgerType[type]),
        String(group.length),
        lira(sum(group.map(({ amount }) => amount))),
      ]),
    ],
    warnings: [
      ...reviewed.flatMap(({ order, review }) =>
        review.issues.map((issue) => [texts.order, order.orderNo, orderIssue[issue]]),
      ),
      ...checkedRefunds.flatMap(({ refund, issues }) => issues.map((issue) => [texts.refund, refund.id, issue])),
    ],
  };
}

export const tableFile = (table: DayCloseTable, rows: Row[]) => ({
  name: dayCloseTables[table].file,
  data: Buffer.from(toCsv([dayCloseTables[table].columns, ...rows])),
  rowCount: rows.length,
});
