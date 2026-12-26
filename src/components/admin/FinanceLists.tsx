import Link from "next/link";

import { couponOwner } from "@/content/admin/commerce";
import {
  financePaths,
  ledgerPages,
  ledgerType,
  orderReviewHref,
  payoutStatus,
  rateSource,
  ratesPage,
  taxReviewPage,
  taxReviewState,
  type LedgerPage,
} from "@/content/admin/finance";
import { filterHref } from "@/lib/admin/filters";
import { price, rate } from "@/lib/commerce/money";
import { shortDate, shortDateTime } from "@/lib/format";
import type { getBalances, getEntries, getPayoutRecords } from "@/server/admin/finance";
import type { getWriters } from "@/server/admin/writer-finance";
import { authorName } from "@/server/reader/visible";

import styles from "./admin.module.css";
import { Entry, Person, type Column, type RowOf } from "./DataTable";
import { Badge } from "./Panel";

type EntryRow = RowOf<typeof getEntries>;

const WriterEntry = ({ author }: { author: EntryRow["author"] }) =>
  author ? <Entry title={authorName(author)} notes={[author.publicId]} /> : "Yazara bağlı değil";

const orderEntry = ({ order, work }: EntryRow) =>
  order ? (
    <Entry href={orderReviewHref(order.orderNo)} title={order.orderNo} notes={[work?.title]} />
  ) : (
    (work?.title ?? "Siparişe bağlı değil")
  );

/** Tek türdeki hareketlerin sütunları; tutarın adı sayfaya göre değişir. */
export const ledgerPageColumns = (kind: LedgerPage): Column<EntryRow>[] => [
  { title: "Sipariş ve eser", cell: orderEntry },
  { title: "Yazar", cell: WriterEntry },
  { title: ledgerPages[kind].amount, cell: ({ amount }) => <strong>{price(amount)}</strong> },
  kind === "campaigns"
    ? { title: "Kupon", cell: ({ coupon }) => (coupon ? <span className={styles.code}>{coupon.code}</span> : "Kayıt yok") }
    : { title: "Hakediş matrahı", cell: ({ order }) => (order ? price(order.authorEarningBaseAmount) : "—") },
  { title: "Okurun ödediği", cell: ({ order }) => (order ? price(order.finalAmount) : "—") },
  { title: "Tarih", cell: ({ createdAt }) => <time dateTime={createdAt.toISOString()}>{shortDateTime(createdAt)}</time> },
];

export const ledgerColumns: Column<EntryRow>[] = [
  { title: "Tür", cell: ({ entryType }) => ledgerType[entryType] },
  { title: "Tutar", cell: ({ amount }) => <strong>{price(amount)}</strong> },
  { title: "Sipariş ve eser", cell: orderEntry },
  { title: "Yazar", cell: WriterEntry },
  {
    title: "Kupon / ödeme",
    cell: ({ coupon, payout }) => {
      if (coupon) return <Entry title={coupon.code} notes={[couponOwner[coupon.owner]]} />;
      return payout ? <Entry title={payoutStatus[payout.status].label} notes={[payout.reference]} /> : "—";
    },
  },
  {
    title: "Kayıt",
    cell: ({ createdAt }) => <time dateTime={createdAt.toISOString()}>{shortDateTime(createdAt)}</time>,
  },
];

export const balanceColumns: Column<RowOf<typeof getBalances>>[] = [
  { title: "Yazar", cell: WriterEntry },
  { title: "Bekleyen", cell: ({ pendingAmount }) => price(pendingAmount) },
  { title: "Ödenebilir", cell: ({ availableAmount }) => price(availableAmount) },
  { title: "Ödeme sürecinde", cell: ({ processingAmount }) => price(processingAmount) },
  { title: "Ödenen", cell: ({ paidAmount }) => price(paidAmount) },
  {
    title: "Güncelleme",
    cell: ({ updatedAt }) => <time dateTime={updatedAt.toISOString()}>{shortDateTime(updatedAt)}</time>,
  },
];

export const payoutColumns: Column<RowOf<typeof getPayoutRecords>>[] = [
  { title: "Yazar", cell: WriterEntry },
  {
    title: "Durum",
    cell: ({ status, _count }) => (
      <div className={styles.stack}>
        <Badge tone={payoutStatus[status].tone}>{payoutStatus[status].label}</Badge>
        <span className={styles.small}>{_count.ledgerEntries} finans hareketi</span>
      </div>
    ),
  },
  { title: "Tutar", cell: ({ amount }) => <strong>{price(amount)}</strong> },
  {
    title: "Dönem",
    cell: ({ periodStart, periodEnd }) =>
      periodStart && periodEnd ? `${shortDate(periodStart)} – ${shortDate(periodEnd)}` : "Belirtilmedi",
  },
  { title: "Yöntem", cell: ({ method, reference }) => <Entry title={method ?? "Belirtilmedi"} notes={[reference]} /> },
  {
    title: "Tarih",
    cell: ({ createdAt, paidAt }) => (
      <Entry title={shortDateTime(createdAt)} notes={[paidAt && `Ödeme: ${shortDateTime(paidAt)}`]} />
    ),
  },
];

type WriterRow = RowOf<typeof getWriters>;

export const rateText = ({ points, source }: WriterRow["rate"]) => ratesPage.effective(rate(points), rateSource[source]);

const writerColumn = (path: string): Column<WriterRow> => ({
  title: "Yazar",
  cell: (writer) => (
    <Person
      href={filterHref(path, { yazar: writer.publicId })}
      name={authorName(writer)}
      email={writer.email}
      note={writer.publicId}
    />
  ),
});

const openColumn = (path: string, label: string): Column<WriterRow> => ({
  title: "Yönetim",
  cell: ({ publicId }) => (
    <Link className={styles.link} href={filterHref(path, { yazar: publicId })}>
      {label}
    </Link>
  ),
});

export const rateWriterColumns: Column<WriterRow>[] = [
  writerColumn(financePaths.rates),
  { title: "Komisyon", cell: (writer) => rateText(writer.rate) },
  openColumn(financePaths.rates, ratesPage.list.open),
];

export const TaxState = ({ taxReview: { state, review } }: Pick<WriterRow, "taxReview">) => (
  <div className={styles.stack}>
    <Badge tone={taxReviewState[state].tone}>{taxReviewState[state].label}</Badge>
    {review?.validUntil ? <span className={styles.small}>Bitiş: {shortDate(review.validUntil)}</span> : null}
  </div>
);

export const taxWriterColumns: Column<WriterRow>[] = [
  writerColumn(financePaths.taxReview),
  { title: "Belge incelemesi", cell: TaxState },
  openColumn(financePaths.taxReview, taxReviewPage.list.open),
];
