import type { Metadata } from "next";
import Link from "next/link";

import night from "@/components/account/night.module.css";
import styles from "@/components/checkout/checkout.module.css";
import { orderStatus, ordersPage as page } from "@/content/checkout";
import { accountPath } from "@/lib/account";
import { price } from "@/lib/commerce/money";
import { libraryPath, orderPath, ordersPath } from "@/lib/commerce/paths";
import { shortDateTime } from "@/lib/format";
import { getReaderOrders } from "@/server/commerce/reader-orders";
import { requireReader } from "@/server/reader/access";

export const metadata: Metadata = { title: page.seoTitle };

export default async function OrdersPage() {
  const { user } = await requireReader(ordersPath);
  const orders = await getReaderOrders(user.id);

  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div>
          <p className={night.eyebrow}>{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p>{page.text}</p>
        </div>
        <div className={styles.links}>
          <Link className={styles.quiet} href={libraryPath}>
            {page.library}
          </Link>
          <Link className={styles.quiet} href={accountPath}>
            {page.account}
          </Link>
        </div>
      </header>
      {orders.length === 0 ? (
        <section className={styles.panel}>
          <h2>{page.empty.title}</h2>
          <p>{page.empty.text}</p>
          <div className={styles.links}>
            <Link className={night.button} href="/kesfet">
              {page.discover}
            </Link>
          </div>
        </section>
      ) : (
        <ul className={styles.orders}>
          {orders.map(({ id, orderNo, work, status, ...order }) => (
            <li key={id} className={styles.panel}>
              <p className={night.eyebrow}>
                {page.number}: {orderNo}
              </p>
              <h2>{work.title}</h2>
              <p>{shortDateTime(order.paidAt ?? order.createdAt)}</p>
              <dl className={styles.facts}>
                <div>
                  <dt>{page.amounts.price}</dt>
                  <dd>{price(order.originalAmount)}</dd>
                </div>
                <div>
                  <dt>{page.amounts.discount}</dt>
                  <dd>{price(-order.discountAmount)}</dd>
                </div>
                <div>
                  <dt>{page.amounts.total}</dt>
                  <dd>{price(order.finalAmount)}</dd>
                </div>
                <div>
                  <dt>{page.amounts.status}</dt>
                  <dd>{status === "paid" && order.finalAmount === BigInt(0) ? page.free : orderStatus[status]}</dd>
                </div>
              </dl>
              {order.couponCodeSnapshot ? (
                <p>
                  {page.coupon}: {order.couponCodeSnapshot}
                </p>
              ) : null}
              <div className={styles.links}>
                <Link className={styles.quiet} href={orderPath(orderNo)}>
                  {page.detail}
                </Link>
                <Link href={`/kitap/${work.slug}`}>{page.work}</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
