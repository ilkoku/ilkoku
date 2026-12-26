import Link from "next/link";

import night from "@/components/account/night.module.css";
import styles from "@/components/writer/commerce/commerce.module.css";
import { CommerceHero, Facts, Panel } from "@/components/writer/commerce/parts";
import desk from "@/components/writer/desk.module.css";
import { salesPage as page, saleStatus } from "@/content/commerce";
import { defaultCommission, price, rate, serviceFee } from "@/lib/commerce/money";
import { getSaleWorks } from "@/server/commerce/writer-sales";
import { requireWriter } from "@/server/writer/access";

export const metadata = { title: page.seoTitle };

type SaleWork = Awaited<ReturnType<typeof getSaleWorks>>[number];

function modelOf({ sale }: SaleWork) {
  if (!sale) return page.models.unset;
  if (sale.model === "free") return page.models.free;
  if (sale.price === 0) return page.models.zero;
  return `Ücretli · ${price(sale.price)} ${sale.isVatKnown ? "(KDV dâhil)" : "(eski fiyat kaydı)"}`;
}

export default async function SalesPage() {
  const { id: authorId } = await requireWriter("/satis-erisim");
  const works = await getSaleWorks(authorId);
  const { zero } = page;

  return (
    <>
      <CommerceHero eyebrow={page.eyebrow} title={page.title} text={page.text}>
        <span className={styles.badge}>{page.badge}</span>
      </CommerceHero>

      {works.length > 0 ? (
        <section aria-label="Eserler">
          {works.map((work) => (
            <article key={work.id} className={styles.work}>
              <div>
                <p className={night.eyebrow}>{page.work.eyebrow}</p>
                <h2>{work.title}</h2>
                <p>
                  {[
                    `${work.chapterCount} bölüm`,
                    modelOf(work),
                    work.sale && (work.isPublished ? saleStatus[work.sale.status] : page.work.unpublished),
                  ]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>
              <div className={styles.links}>
                {work.isOpen ? <Link href={`/kitap/${work.slug}`}>{page.work.view}</Link> : null}
                {work.sale?.model === "paid" ? (
                  <Link href={`/satis-erisim/kazanc-hesaplama?eser=${work.id}`}>{page.work.earnings}</Link>
                ) : null}
                <Link className={desk.primary} href={`/satis-erisim/${work.id}`}>
                  {work.sale ? page.work.settings : page.work.plan}
                </Link>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <p className={styles.empty}>{page.empty}</p>
      )}

      <nav className={styles.links} aria-label={page.title}>
        {page.links.map(({ label, href }) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>

      <Panel eyebrow={zero.eyebrow} title={zero.title} text={zero.text}>
        <Facts
          items={{
            "0 TL işlem tutarı": price(0),
            "Genel komisyon oranı": `${rate(defaultCommission)} (varsa özel oran)`,
            "Faturasız yazar için koşullu aracılık": rate(serviceFee),
            "Gerçek tahsilat": "Kapalı",
          }}
        />
        <p className={styles.note}>{zero.note}</p>
        <div className={styles.links}>
          <Link className={desk.outline} href="/satis-erisim/odeme-vergi-bilgileri">
            {zero.billing}
          </Link>
          <Link href="/satis-erisim/kazanc-hesaplama">{zero.earnings}</Link>
        </div>
      </Panel>

      <p className={styles.note}>{page.notice}</p>
    </>
  );
}
