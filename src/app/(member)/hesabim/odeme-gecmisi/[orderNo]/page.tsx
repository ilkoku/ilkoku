import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import night from "@/components/account/night.module.css";
import styles from "@/components/checkout/checkout.module.css";
import { RefundRequest } from "@/components/checkout/RefundRequest";
import { ActionButton } from "@/components/writer/ActionButton";
import { checkoutPage, orderPage as page, ordersPage, orderStatus } from "@/content/checkout";
import { price } from "@/lib/commerce/money";
import { orderPath, ordersPath } from "@/lib/commerce/paths";
import { shortDateTime } from "@/lib/format";
import { withReturnPath } from "@/lib/return-path";
import { cancelOrderAction } from "@/server/commerce/reader-actions";
import { getReaderOrder } from "@/server/commerce/reader-orders";
import { canAskRefund, findRefundRequest } from "@/server/commerce/refund";
import { requireReader } from "@/server/reader/access";

export const metadata: Metadata = { title: page.seoTitle };

const { state, amounts, parties } = page;

function Facts({ items }: { items: Record<string, string> }) {
  return (
    <dl className={styles.facts}>
      {Object.entries(items).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Section({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section className={styles.panel}>
      <p className={night.eyebrow}>{eyebrow}</p>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default async function OrderPage({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const { user } = await requireReader(orderPath(orderNo));
  const order = await getReaderOrder(user.id, orderNo);
  if (!order) notFound();

  const { work, status, consent, legalSnapshot: seller, priceQuoteSnapshot: quote } = order;
  const hasAccess = status === "paid" && order.entitlement?.status === "active";
  const refundRequest = canAskRefund(status) ? await findRefundRequest(user, orderNo) : null;

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <p className={night.eyebrow}>{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p>{work.title}</p>
        </div>
        <Link className={styles.quiet} href={ordersPath}>
          {page.back}
        </Link>
      </header>

      <Section eyebrow={state.eyebrow} title={orderStatus[status]}>
        <Facts
          items={{
            [state.number]: orderNo,
            [state.created]: shortDateTime(order.createdAt),
            [state.paid]: order.paidAt ? shortDateTime(order.paidAt) : "—",
            ...(order.refundedAt ? { [state.refundedAt]: shortDateTime(order.refundedAt) } : {}),
            [state.access]: hasAccess ? state.active : state.inactive,
          }}
        />
        {hasAccess ? (
          <div className={styles.links}>
            <Link className={night.button} href={withReturnPath(`/oku/${work.slug}/kapak`, orderPath(orderNo))} prefetch={false}>
              {state.read}
            </Link>
          </div>
        ) : (
          <p>{status === "refunded" ? state.refunded : state.locked}</p>
        )}
        {status === "pending_payment" ? (
          <div className={styles.links}>
            <ActionButton
              className={styles.quiet}
              label={checkoutPage.pending.cancel}
              question={checkoutPage.pending.question}
              action={cancelOrderAction.bind(null, orderNo)}
            />
          </div>
        ) : null}
        {canAskRefund(status) ? (
          <RefundRequest orderNo={orderNo} request={refundRequest && { status: refundRequest.status, date: shortDateTime(refundRequest.at) }} />
        ) : null}
      </Section>

      <Section eyebrow={amounts.eyebrow} title={amounts.title}>
        <Facts
          items={{
            ...(quote
              ? { [amounts.netPrice]: price(quote.listNetAmount), [amounts.tax]: price(quote.listVatAmount) }
              : { [amounts.price]: price(order.originalAmount) }),
            ...(order.couponOwnerSnapshot
              ? { [checkoutPage.coupons.owners[order.couponOwnerSnapshot].discount]: price(-order.discountAmount) }
              : {}),
            [amounts.total]:
              status === "paid" && order.finalAmount === BigInt(0) ? ordersPage.free : price(order.finalAmount),
          }}
        />
        {order.couponCodeSnapshot ? (
          <p>
            {amounts.coupon}: {order.couponCodeSnapshot}
          </p>
        ) : null}
        <p>
          {amounts.note} {quote ? null : amounts.oldNote}
        </p>
      </Section>

      <Section eyebrow={parties.eyebrow} title={parties.title}>
        {seller ? (
          <Facts
            items={{
              [parties.seller]: seller.sellerName,
              [parties.role]: parties.roles[seller.sellerMode],
              ...(seller.sellerMode === "third_party" ? { [parties.platform]: parties.platformRole } : {}),
              [parties.contact]: seller.sellerEmail,
              [parties.address]: seller.sellerAddress,
            }}
          />
        ) : (
          <p>{parties.missing}</p>
        )}
        {consent ? <p>{parties.consent(consent.documentVersion, shortDateTime(consent.acceptedAt))}</p> : null}
      </Section>
    </div>
  );
}
