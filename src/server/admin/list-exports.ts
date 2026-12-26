import "server-only";

import { orderStatus, paymentMethod, paymentStatus, refundStatus } from "@/content/admin/commerce";
import { exportsByName, type ExportName } from "@/content/admin/exports";
import { ledgerType, payoutStatus } from "@/content/admin/finance";
import { readFilterValues, type AdminPage } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { priceInput } from "@/lib/commerce/money";
import { toCsv } from "@/lib/csv";
import { tableTime } from "@/lib/format";
import { authorName } from "@/server/reader/visible";

import { getEntries, getEntriesOf, getPayoutRecords } from "./finance";
import { getOrders, getPayments, getRefunds } from "./sales";

const rowLimit = 5000;

type Person = Parameters<typeof authorName>[0] & { publicId: string };
type Rows = { total: number; rows: string[][] };

const lira = (minor: bigint) => priceInput(Number(minor));
const time = (date: Date | null) => (date ? tableTime(date) : "");
const person = (member: Person | null) => (member ? `${authorName(member)} (${member.publicId})` : "");

const table = <Row>({ total, rows }: AdminPage<Row>, cells: (row: Row) => (string | null)[]): Rows => ({
  total,
  rows: rows.map((row) => cells(row).map((value) => value ?? "")),
});

const entries = (list: Awaited<ReturnType<typeof getEntries>>) =>
  table(list, ({ entryType, amount, order, work, author, coupon, createdAt }) => [
    ledgerType[entryType],
    lira(amount),
    order?.orderNo ?? null,
    work?.title ?? null,
    person(author),
    coupon?.code ?? null,
    time(createdAt),
  ]);

const read = <Name extends ExportName>(name: Name, query: SearchParams) =>
  readFilterValues<(typeof exportsByName)[Name]["filters"]>(exportsByName[name].filters, query).values;

const lists: Record<ExportName, (query: SearchParams) => Promise<Rows>> = {
  orders: async (query) =>
    table(await getOrders(read("orders", query), 1, rowLimit), (order) => [
      order.orderNo,
      orderStatus[order.status].label,
      order.work.title,
      person(order.author),
      person(order.reader),
      lira(order.originalAmount),
      lira(order.discountAmount),
      lira(order.finalAmount),
      order.couponCodeSnapshot,
      time(order.createdAt),
      time(order.paidAt),
    ]),
  payments: async (query) =>
    table(await getPayments(read("payments", query), 1, rowLimit), (payment) => [
      payment.order.orderNo,
      paymentStatus[payment.status].label,
      payment.order.work.title,
      person(payment.order.reader),
      paymentMethod[payment.method],
      payment.providerTransactionId,
      lira(payment.amount),
      payment.failureMessage ?? payment.failureCode,
      time(payment.createdAt),
      time(payment.completedAt),
    ]),
  refunds: async (query) =>
    table(await getRefunds(read("refunds", query), 1, rowLimit), (refund) => [
      refund.order.orderNo,
      refundStatus[refund.status].label,
      refund.order.work.title,
      person(refund.order.reader),
      lira(refund.amount),
      refund.reason,
      time(refund.createdAt),
      time(refund.processedAt),
    ]),
  ledger: async (query) => entries(await getEntries(read("ledger", query), 1, rowLimit)),
  commission: async (query) => entries((await getEntriesOf("commission", read("commission", query), 1, rowLimit)).list),
  earnings: async (query) => entries((await getEntriesOf("earnings", read("earnings", query), 1, rowLimit)).list),
  campaigns: async (query) => entries((await getEntriesOf("campaigns", read("campaigns", query), 1, rowLimit)).list),
  payouts: async (query) =>
    table(await getPayoutRecords(read("payouts", query), 1, rowLimit), (payout) => [
      person(payout.author),
      payoutStatus[payout.status].label,
      lira(payout.amount),
      payout.method,
      payout.reference,
      time(payout.createdAt),
      time(payout.paidAt),
    ]),
};

/** Süzülmüş listenin tablo dosyası; tek dosyaya sığmıyorsa boş döner. */
export async function createListFile(name: ExportName, query: SearchParams) {
  const { total, rows } = await lists[name](query);
  return total > rowLimit ? null : toCsv([exportsByName[name].columns, ...rows]);
}
