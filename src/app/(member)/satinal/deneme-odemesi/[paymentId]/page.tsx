import type { Metadata } from "next";
import { notFound } from "next/navigation";

import night from "@/components/account/night.module.css";
import styles from "@/components/checkout/checkout.module.css";
import { testPaymentPage as page } from "@/content/checkout";
import { price } from "@/lib/commerce/money";
import { testPaymentPath } from "@/lib/commerce/paths";
import { finishTestPaymentAction } from "@/server/commerce/reader-actions";
import { getReaderPayment } from "@/server/commerce/reader-orders";
import { requireReader } from "@/server/reader/access";

export const metadata: Metadata = { title: page.seoTitle };

export default async function TestPaymentPage({ params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params;
  const { user } = await requireReader(testPaymentPath(paymentId));
  const payment = await getReaderPayment(user.id, paymentId);
  if (!payment) notFound();
  const { order } = payment;

  return (
    <div className={styles.page}>
      <section className={styles.panel}>
        <p className={night.eyebrow}>{page.eyebrow}</p>
        <h1>{page.title}</h1>
        <p>{page.text}</p>
        <dl className={styles.amounts}>
          <div>
            <dt>
              {page.order} {order.orderNo}
            </dt>
            <dd>{order.work.title}</dd>
          </div>
          <div>
            <dt>{page.total}</dt>
            <dd>{price(payment.amount)}</dd>
          </div>
        </dl>
        <form className={styles.links} action={finishTestPaymentAction.bind(null, paymentId)}>
          {Object.entries(page.outcomes).map(([outcome, label]) => (
            <button
              key={outcome}
              name="outcome"
              value={outcome}
              className={outcome === "succeeded" ? night.button : styles.quiet}
            >
              {label}
            </button>
          ))}
        </form>
      </section>
    </div>
  );
}
