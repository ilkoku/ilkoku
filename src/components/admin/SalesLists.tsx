import Link from "next/link";

import {
  acquiredForFree,
  couponOwner,
  entitlementSource,
  entitlementStatus,
  orderStatus,
  ordersPage,
  paymentMethod,
  paymentStatus,
  refundsPage,
  refundStatus,
  salesPaths,
} from "@/content/admin/commerce";
import { orderReviewHref } from "@/content/admin/finance";
import { price } from "@/lib/commerce/money";
import { filterHref } from "@/lib/admin/filters";
import { shortDateTime } from "@/lib/format";
import type { getEntitlements, getFreeOrders, getOrders, getPayments, getRefunds } from "@/server/admin/sales";
import { authorName } from "@/server/reader/visible";

import styles from "./admin.module.css";
import { Entry, type Column, type RowOf } from "./DataTable";
import { Badge } from "./Panel";

type PersonNames = Parameters<typeof authorName>[0] & { publicId: string };

const personNote = (role: string, person: PersonNames) => `${role}: ${authorName(person)} · ${person.publicId}`;
const dateOr = (date: Date | null | undefined, missing = "—") => (date ? shortDateTime(date) : missing);

const orderHref = (orderNo: string) => filterHref(salesPaths.orders, { arama: orderNo });
const isFree = ({ status, finalAmount }: { status: string; finalAmount: bigint }) =>
  status === "paid" && finalAmount === BigInt(0);

export const orderColumns: Column<RowOf<typeof getOrders>>[] = [
  {
    title: "Sipariş",
    cell: (order) => {
      const { label, tone } = isFree(order) ? acquiredForFree : orderStatus[order.status];
      return (
        <div className={styles.stack}>
          <span className={styles.code}>{order.orderNo}</span>
          <Badge tone={tone}>{label}</Badge>
          <Link className={styles.link} href={orderReviewHref(order.orderNo)}>
            {ordersPage.review}
          </Link>
        </div>
      );
    },
  },
  {
    title: "Eser ve taraflar",
    cell: ({ work, author, reader }) => (
      <Entry title={work.title} notes={[personNote("Satıcı yazar", author), personNote("Alıcı okur", reader)]} />
    ),
  },
  {
    title: "Tutar",
    cell: ({ finalAmount, originalAmount, discountAmount, authorEarningBaseAmount }) => (
      <Entry
        title={price(finalAmount)}
        notes={[
          `Eser: ${price(originalAmount)}`,
          `İndirim: ${price(discountAmount)}`,
          `Hakediş matrahı: ${price(authorEarningBaseAmount)}`,
        ]}
      />
    ),
  },
  {
    title: "Kupon",
    cell: ({ couponCodeSnapshot: code, couponOwnerSnapshot: owner }) =>
      code ? <Entry title={code} notes={[owner && couponOwner[owner]]} /> : "Yok",
  },
  {
    title: "Ödeme ve erişim",
    cell: ({ entitlement, _count, ...order }) => (
      <Entry
        title={isFree(order) ? "Tahsilat yok" : `${_count.payments} ödeme denemesi`}
        notes={[
          `${_count.refunds} iade kaydı`,
          `Erişim: ${entitlement ? entitlementStatus[entitlement.status].label : "oluşmadı"}`,
        ]}
      />
    ),
  },
  {
    title: "Tarih ve onay",
    cell: ({ createdAt, paidAt, consent }) => (
      <Entry
        title={shortDateTime(createdAt)}
        notes={[
          `Tamamlanma: ${dateOr(paidAt)}`,
          consent
            ? `Koşullar: sürüm ${consent.documentVersion}, ${shortDateTime(consent.acceptedAt)}`
            : "Koşul onayı kaydı yok",
        ]}
      />
    ),
  },
];

type Attempt = { method: keyof typeof paymentMethod; provider: string; providerTransactionId: string | null };

const AttemptEntry = ({ method, provider, providerTransactionId }: Attempt) => (
  <Entry title={paymentMethod[method]} notes={[provider, providerTransactionId ?? "İşlem numarası yok"]} />
);

type OrderSummary = RowOf<typeof getPayments>["order"];

const OrderEntry = ({ orderNo, status, work, reader }: OrderSummary) => (
  <Entry
    href={orderHref(orderNo)}
    title={orderNo}
    notes={[work.title, personNote("Okur", reader), `Sipariş: ${orderStatus[status].label}`]}
  />
);

export const paymentColumns: Column<RowOf<typeof getPayments>>[] = [
  { title: "Durum", cell: ({ status }) => <Badge tone={paymentStatus[status].tone}>{paymentStatus[status].label}</Badge> },
  { title: "Sipariş", cell: ({ order }) => <OrderEntry {...order} /> },
  { title: "Yöntem", cell: (payment) => <AttemptEntry {...payment} /> },
  { title: "Tutar", cell: ({ amount }) => price(amount) },
  {
    title: "Sonuç",
    cell: ({ failureCode, failureMessage, _count }) => (
      <Entry title={failureCode ?? "Hata yok"} notes={[failureMessage, `${_count.refunds} iade kaydı`]} />
    ),
  },
  {
    title: "Tarih",
    cell: ({ createdAt, completedAt }) => (
      <Entry title={shortDateTime(createdAt)} notes={[`Tamamlanma: ${dateOr(completedAt)}`]} />
    ),
  },
];

type FreeOrder = Awaited<ReturnType<typeof getFreeOrders>>["orders"][number];

export const freeOrderColumns: Column<FreeOrder>[] = [
  {
    title: "Sipariş",
    cell: ({ orderNo, work }) => <Entry href={orderHref(orderNo)} title={orderNo} notes={[work.title]} />,
  },
  { title: "Tutar", cell: () => <Entry title={price(0)} notes={["Tahsilat yok"]} /> },
  { title: "Tamamlanma", cell: ({ paidAt }) => dateOr(paidAt) },
];

export const refundColumns: Column<RowOf<typeof getRefunds>>[] = [
  {
    title: "Durum",
    cell: ({ status, order }) => (
      <div className={styles.stack}>
        <Badge tone={refundStatus[status].tone}>{refundStatus[status].label}</Badge>
        <Link className={styles.link} href={orderReviewHref(order.orderNo)}>
          {status === "requested" ? refundsPage.decide : refundsPage.review}
        </Link>
      </div>
    ),
  },
  { title: "Sipariş", cell: ({ order }) => <OrderEntry {...order} /> },
  { title: "Tutar", cell: ({ amount }) => price(amount) },
  { title: "Bağlı ödeme", cell: ({ payment }) => (payment ? <AttemptEntry {...payment} /> : "Ödeme kaydı yok") },
  { title: "Neden", cell: ({ reason }) => reason ?? "Yazılmamış" },
  {
    title: "Tarih",
    cell: ({ createdAt, processedAt }) => (
      <Entry title={shortDateTime(createdAt)} notes={[`Tamamlanma: ${dateOr(processedAt)}`]} />
    ),
  },
];

const saleStatus = { draft: "Taslak", ready: "Satışa hazır", active: "Satışta", paused: "Duraklatıldı" };

export const entitlementColumns: Column<RowOf<typeof getEntitlements>>[] = [
  {
    title: "Durum",
    cell: ({ status, source }) => (
      <div className={styles.stack}>
        <Badge tone={entitlementStatus[status].tone}>{entitlementStatus[status].label}</Badge>
        <span className={styles.small}>{entitlementSource[source]}</span>
      </div>
    ),
  },
  { title: "Eser", cell: ({ work }) => <Entry href={`/kitap/${work.slug}`} title={work.title} /> },
  { title: "Okur", cell: ({ reader }) => <Entry title={authorName(reader)} notes={[reader.publicId]} /> },
  {
    title: "Sipariş",
    cell: ({ order }) =>
      order ? (
        <Entry
          href={orderHref(order.orderNo)}
          title={order.orderNo}
          notes={[orderStatus[order.status].label, price(order.finalAmount)]}
        />
      ) : (
        "Siparişe bağlı değil"
      ),
  },
  {
    title: "Eserin satışı",
    cell: ({ work: { saleConfiguration: sale } }) =>
      sale ? (
        <Entry title={sale.saleModel === "paid" ? "Ücretli" : "Ücretsiz"} notes={[saleStatus[sale.status]]} />
      ) : (
        "Ayarlanmadı"
      ),
  },
  {
    title: "Tarih",
    cell: ({ grantedAt, revokedAt }) => (
      <Entry title={shortDateTime(grantedAt)} notes={[revokedAt && `Geri alma: ${shortDateTime(revokedAt)}`]} />
    ),
  },
];
