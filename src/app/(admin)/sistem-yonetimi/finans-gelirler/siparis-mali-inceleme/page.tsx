import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { Entry, type Column, type RowOf } from "@/components/admin/DataTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { ListPage } from "@/components/admin/ListPage";
import { OrderDecision } from "@/components/admin/OrderDecision";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Facts, Notice, Panel } from "@/components/admin/Panel";
import { orderStatus, salesPaths } from "@/content/admin/commerce";
import {
  financePaths,
  ledgerType,
  orderIssue,
  orderReviewFilters,
  orderReviewHref,
  orderReviewPage as page,
  taxDocument,
} from "@/content/admin/finance";
import { workSalePage } from "@/content/commerce";
import { filterHref, readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { price, rate } from "@/lib/commerce/money";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getOrderReview, getRecentOrders } from "@/server/admin/order-reviews";
import { authorName } from "@/server/reader/visible";

export const metadata = { title: page.seoTitle };

type OrderReviewRecord = NonNullable<Awaited<ReturnType<typeof getOrderReview>>>;
type Order = OrderReviewRecord["order"];

const recentColumns: Column<RowOf<typeof getRecentOrders>>[] = [
  {
    title: "Sipariş",
    cell: ({ orderNo, work }) => <Entry href={orderReviewHref(orderNo)} title={orderNo} notes={[work.title]} />,
  },
  { title: "Durum", cell: ({ status }) => <Badge tone={orderStatus[status].tone}>{orderStatus[status].label}</Badge> },
  { title: "Tutar", cell: ({ finalAmount }) => price(finalAmount) },
  { title: "Tarih", cell: ({ createdAt }) => shortDateTime(createdAt) },
];

function OrderFacts({ order }: { order: Order }) {
  const { priceQuoteSnapshot: quote, commissionRateSnapshot: commission, financialLedgerEntries: entries } = order;
  const missing = "Kayıt yok";
  return (
    <Panel
      title={page.source}
      action={<Link href={filterHref(salesPaths.orders, { arama: order.orderNo })}>{page.orders}</Link>}
    >
      <Facts
        items={[
          { label: "Eser", value: order.work.title },
          { label: "Satıcı", value: order.legalSnapshot?.sellerName ?? missing },
          { label: "Yazar", value: authorName(order.author) },
          { label: "Alıcı okur", value: authorName(order.reader) },
          { label: "Durum", value: orderStatus[order.status].label },
          { label: "Ödeme zamanı", value: order.paidAt ? shortDateTime(order.paidAt) : null },
          { label: "KDV hariç fiyat", value: quote ? price(quote.listNetAmount) : missing },
          { label: "Fiyatın KDV'si", value: quote ? price(quote.listVatAmount) : missing },
          { label: "İndirim", value: price(order.discountAmount) },
          { label: "Okurun ödeyeceği", value: price(order.finalAmount) },
          { label: "Komisyon oranı", value: commission ? rate(commission.commissionRateBps) : missing },
          { label: "Kupon", value: order.couponCodeSnapshot ?? "Yok" },
          { label: "Tahsilat kaydı", value: order.payments.length },
          { label: "İade kaydı", value: order.refunds.length },
          {
            label: "Finans hareketleri",
            value: entries.map(({ entryType, amount }) => `${ledgerType[entryType]}: ${price(amount)}`).join(", ") || "Yok",
          },
        ]}
      />
    </Panel>
  );
}

const matchingDocument = {
  commercial_invoice: "invoicing",
  self_employed_receipt: "invoicing",
  gvk18_expense_receipt: "non_invoicing",
} as const;

function DocumentPanel({ order, review: { documentKind }, chosenDocument }: OrderReviewRecord) {
  const texts = page.document;
  const isMismatch = documentKind && chosenDocument && matchingDocument[documentKind] !== chosenDocument;
  return (
    <Panel
      title={texts.title}
      action={<Link href={filterHref(financePaths.taxReview, { yazar: order.author.publicId })}>{page.taxLink}</Link>}
    >
      <Facts
        items={[
          {
            label: texts.chosen,
            value: chosenDocument ? workSalePage.model.document.chosen[chosenDocument] : texts.unchosen,
          },
          { label: texts.reviewed, value: documentKind ? taxDocument[documentKind] : "Yok" },
        ]}
      />
      {isMismatch ? <Notice text={texts.mismatch} tone="wait" /> : null}
    </Panel>
  );
}

const settlementLines = [
  "total",
  "net",
  "vat",
  "commission",
  "royalty",
  "invoiceVat",
  "service",
  "serviceVat",
  "withholding",
  "payment",
] as const;

function SettlementPanel({ settlement }: { settlement: NonNullable<OrderReviewRecord["review"]["settlement"]> }) {
  const texts = page.settlement;
  return (
    <Panel title={texts.title}>
      <p className={styles.text}>{texts.text}</p>
      <Facts items={settlementLines.map((line) => ({ label: texts[line], value: price(settlement[line]) }))} />
    </Panel>
  );
}

function OrderReviewDetail({ record }: { record: OrderReviewRecord }) {
  const { order, review } = record;
  const { issues, settlement, isFree } = review;
  return (
    <>
      <OrderDecision order={order} />
      {issues.length > 0 ? (
        <section className={styles.notice} data-tone="wait">
          <strong>{page.issues.title(issues.length)}</strong>
          <ul>
            {issues.map((issue) => (
              <li key={issue}>{orderIssue[issue]}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {isFree ? <Notice text={page.free} /> : null}
      {settlement ? <SettlementPanel settlement={settlement} /> : null}
      <DocumentPanel {...record} />
      <OrderFacts order={order} />
    </>
  );
}

export default async function OrderReviewPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(financePaths.orderReview);
  const { values, page: number } = readFilterValues(orderReviewFilters, await searchParams);
  const filters = { fields: orderReviewFilters, values };

  if (!values.siparis) {
    return (
      <ListPage
        path={financePaths.orderReview}
        page={{ ...page, list: page.recent }}
        filters={filters}
        list={await getRecentOrders(number)}
        columns={recentColumns}
      />
    );
  }

  const record = await getOrderReview(values.siparis);
  return (
    <>
      <PageHeading eyebrow={page.title} title={record?.order.orderNo ?? values.siparis} text={page.text} />
      <Panel title={page.open}>
        <FilterForm action={financePaths.orderReview} {...filters} />
        {record ? null : <p className={styles.empty}>{page.notFound}</p>}
      </Panel>
      {record ? <OrderReviewDetail record={record} /> : null}
    </>
  );
}
