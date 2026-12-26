import Link from "next/link";

import styles from "@/components/writer/commerce/commerce.module.css";
import { CommerceHero, Facts, Panel } from "@/components/writer/commerce/parts";
import desk from "@/components/writer/desk.module.css";
import { incomePage, payoutsPage as page } from "@/content/commerce";
import { price } from "@/lib/commerce/money";
import { shortDate } from "@/lib/format";
import { getBalance, getPayouts } from "@/server/commerce/income";
import { requireWriter } from "@/server/writer/access";

export const metadata = { title: page.seoTitle };

const dateOf = (value: Date | null) => (value ? shortDate(value.toISOString()) : "—");

export default async function PayoutsPage() {
  const { id: authorId } = await requireWriter("/satis-erisim/odemelerim");
  const [balance, payouts] = [await getBalance(authorId), await getPayouts(authorId)];
  const { history } = page;

  return (
    <>
      <CommerceHero eyebrow={page.eyebrow} title={page.title} text={page.text}>
        <Link className={desk.outline} href="/gelirler">
          {page.back}
        </Link>
      </CommerceHero>
      <section className={styles.money} aria-label={page.title}>
        <dl>
          {(["pending", "available"] as const).map((stage) => (
            <div key={stage}>
              <dt>{incomePage.balance[stage]}</dt>
              <dd>{price(balance[stage])}</dd>
            </div>
          ))}
        </dl>
        <dl>
          {(["processing", "paid"] as const).map((stage) => (
            <div key={stage} className={styles.minor}>
              <dt>{incomePage.balance[stage]}</dt>
              <dd>{price(balance[stage])}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Panel eyebrow={history.eyebrow} title={history.title} text={history.text} badge={`${payouts.length} kayıt`}>
        {payouts.map((payout) => (
          <article key={payout.id} className={styles.record}>
            <header>
              <div>
                <h3>{page.status[payout.status]}</h3>
              </div>
              <strong>{price(payout.amount)}</strong>
            </header>
            <Facts
              items={{
                Dönem:
                  payout.periodStart || payout.periodEnd
                    ? `${dateOf(payout.periodStart)} – ${dateOf(payout.periodEnd)}`
                    : "—",
                "Kayıt tarihi": dateOf(payout.createdAt),
                "Ödeme tarihi": dateOf(payout.paidAt),
                "Yöntem / referans":
                  [payout.method, payout.reference].filter(Boolean).join(" · ") || history.noMethod,
              }}
            />
          </article>
        ))}
        {payouts.length === 0 ? <p className={styles.empty}>{history.empty}</p> : null}
      </Panel>
      <div className={styles.links}>
        <Link className={desk.outline} href="/satis-erisim/odeme-vergi-bilgileri">
          {page.billing}
        </Link>
      </div>
      <p className={styles.note}>{page.notice}</p>
    </>
  );
}
