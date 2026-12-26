import Link from "next/link";

import night from "@/components/account/night.module.css";
import styles from "@/components/writer/commerce/commerce.module.css";
import { CommerceHero, Facts, Panel } from "@/components/writer/commerce/parts";
import desk from "@/components/writer/desk.module.css";
import { incomePage as page, invoiceStatus } from "@/content/commerce";
import { price, rate } from "@/lib/commerce/money";
import { dateTime } from "@/lib/format";
import { getBilling } from "@/server/commerce/billing";
import { getBalance, getIncome, getOrders } from "@/server/commerce/income";
import { requireWriter } from "@/server/writer/access";

export const metadata = { title: page.seoTitle };

export default async function IncomePage() {
  const { id: authorId } = await requireWriter("/gelirler");
  const [billing, balance] = [await getBilling(authorId), await getBalance(authorId)];
  const [{ total, works }, orders] = [await getIncome(authorId), await getOrders(authorId)];
  const deductions =
    total.author_coupon_discount +
    total.payment_provider_fee +
    total.platform_commission +
    total.refund +
    total.tax_withholding;

  // Durumunu bildirmemiş yazardan iş bekler, o yüzden üstte; bildirmişse yalnız bilgidir.
  const billingNote = (
    <p className={billing ? styles.note : styles.notice}>
      {page.billing.label}: <strong>{billing ? invoiceStatus[billing.invoiceStatus] : page.billing.unknown}</strong>.{" "}
      {page.billing.text} <Link href="/satis-erisim/odeme-vergi-bilgileri">{page.billing.link}</Link>
    </p>
  );

  return (
    <>
      <CommerceHero eyebrow={page.eyebrow} title={page.title} text={page.text}>
        <span className={styles.badge}>{page.badge}</span>
        <Link className={desk.outline} href="/satis-erisim/odemelerim">
          {page.payouts}
        </Link>
      </CommerceHero>
      {billing ? null : billingNote}
      <section className={styles.money} aria-label={page.title}>
        <dl>
          <div className={styles.major}>
            <dt>{page.stats.net}</dt>
            <dd>{price(total.author_earning)}</dd>
          </div>
          <div className={styles.minor}>
            <dt>{page.stats.gross}</dt>
            <dd>{price(total.sale_gross)}</dd>
          </div>
          <div className={styles.minor}>
            <dt>{page.stats.deductions}</dt>
            <dd>{price(deductions)}</dd>
          </div>
        </dl>
        <dl>
          {(["pending", "available", "processing", "paid"] as const).map((stage) => (
            <div key={stage}>
              <dt>{page.balance[stage]}</dt>
              <dd>{price(balance[stage])}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Panel eyebrow={page.works.eyebrow} title={page.works.title} text={page.works.text} badge={`${works.length} eser`}>
        {works.map(({ id, title, price: listed, isNetPrice, sold, free, totals }) => (
          <article key={id} className={styles.record}>
            <h3>{title}</h3>
            <Facts
              items={{
                [isNetPrice ? "Kayıtlı fiyat (KDV hariç)" : "Kayıtlı fiyat"]: price(listed),
                "Satış adedi (0 TL hariç)": sold.toLocaleString("tr-TR"),
                "0 TL edinim adedi": free.toLocaleString("tr-TR"),
                "Brüt satış": price(totals.sale_gross),
                "Yazar kupon indirimi": price(totals.author_coupon_discount),
                "Ödeme hizmeti ücreti": price(totals.payment_provider_fee),
                "İlkOku hizmet payı": price(totals.platform_commission),
                İade: price(totals.refund),
                "Vergi / stopaj": price(totals.tax_withholding),
                "Diğer düzeltmeler": price(totals.adjustment),
                "Net hakediş": price(totals.author_earning),
              }}
            />
          </article>
        ))}
        {works.length === 0 ? <p className={styles.empty}>{page.works.empty}</p> : null}
      </Panel>

      <Panel eyebrow={page.orders.eyebrow} title={page.orders.title} text={page.orders.text} badge={`${orders.length} kayıt`}>
        {orders.map((order) => (
          <article key={order.id} className={styles.record}>
            <header>
              <div>
                <p className={night.eyebrow}>{order.number}</p>
                <h3>{order.work}</h3>
              </div>
              <small>{order.date ? dateTime(order.date) : "—"}</small>
            </header>
            <Facts
              items={{
                "Eser fiyatı": price(order.original),
                İndirim: price(order.discount),
                "Okur toplamı": price(order.final),
                "Hakediş matrahı": price(order.base),
                "Sipariş anındaki komisyon": order.commission ? rate(order.commission.points) : page.orders.noRate,
                "Komisyon kaynağı": order.commission
                  ? (page.orders.sources[order.commission.source] ?? order.commission.source)
                  : page.orders.noRate,
              }}
            />
            <small>
              Durum: {order.isRefunded ? page.orders.status.refunded : page.orders.status.paid}
              {order.coupon ? ` · ${page.orders.coupons[order.coupon]}` : ""}
            </small>
          </article>
        ))}
        {orders.length === 0 ? <p className={styles.empty}>{page.orders.empty}</p> : null}
      </Panel>

      <div className={styles.notes}>
        {billing ? billingNote : null}
        <p className={styles.note}>
          {page.rates} <Link href="/satis-erisim/kazanc-hesaplama">{page.ratesLink}</Link>
        </p>
        <p className={styles.note}>{page.source}</p>
      </div>
    </>
  );
}
