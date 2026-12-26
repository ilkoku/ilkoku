import type { Metadata } from "next";
import Link from "next/link";

import night from "@/components/account/night.module.css";
import styles from "@/components/writer/commerce/commerce.module.css";
import { CommerceHero, Facts } from "@/components/writer/commerce/parts";
import desk from "@/components/writer/desk.module.css";
import { overview, saleLogPage as page } from "@/content/account";
import { salesPage } from "@/content/commerce";
import { accountPath } from "@/lib/account";
import { price } from "@/lib/commerce/money";
import { shortDateTime } from "@/lib/format";
import { getSaleLog } from "@/server/commerce/sale-log";
import { requireWriter } from "@/server/writer/access";

export const metadata: Metadata = { title: page.seoTitle, robots: { index: false, follow: false } };

export default async function SaleLogPage() {
  const user = await requireWriter(overview.sections.saleLog.href);
  const entries = await getSaleLog(user.id);

  return (
    <>
      <CommerceHero eyebrow={page.eyebrow} title={page.title} text={page.text}>
        <Link className={desk.outline} href={accountPath}>
          {page.account}
        </Link>
      </CommerceHero>
      {entries.length === 0 ? (
        <section className={desk.panel}>
          <h2>{page.empty.title}</h2>
          <p>{page.empty.text}</p>
        </section>
      ) : (
        <div>
          {entries.map(({ id, work, kind, model, price: amount, at }) => (
            <article key={id} className={styles.record}>
              <header>
                <div>
                  <p className={night.eyebrow}>{page.kinds[kind]}</p>
                  <h2>{work.title}</h2>
                </div>
                <div className={styles.links}>
                  <Link href={`/satis-erisim/${work.id}`}>{salesPage.work.plan}</Link>
                </div>
              </header>
              <Facts
                items={{
                  [page.labels.model]: page.models[model],
                  ...(amount === null ? {} : { [page.labels.price]: price(amount) }),
                  [page.labels.date]: shortDateTime(at),
                }}
              />
            </article>
          ))}
        </div>
      )}
    </>
  );
}
