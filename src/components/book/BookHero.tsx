import Link from "next/link";
import type { ReactNode } from "react";

import site from "@/components/ui/site.module.css";
import type { PublicWork } from "@/lib/catalog";
import { ratings } from "@/lib/catalog/query";
import { checkoutPath } from "@/lib/commerce/paths";
import { longDate } from "@/lib/format";
import { reviewLabels } from "@/lib/reader/filters";
import { withReturnPath } from "@/lib/return-path";
import type { BookSale } from "@/server/commerce/listing";

import { BookCover } from "./BookCover";
import { BookPrice } from "./BookPrice";
import { ShareDialog } from "./ShareDialog";
import styles from "./book.module.css";

const completionLabels = { ongoing: "Sürüyor", completed: "Tamamlandı" };

type BookHeroProps = {
  work: PublicWork;
  sale?: BookSale | null;
  /** Okuma düğmesi; önizlemede verilmez, düz düğme durur. */
  reading?: ReactNode;
  favorite?: ReactNode;
  /** Kitaptan sonra gidilen sayfaların geri bağlantısı. */
  returnPath?: string;
  authorPath?: string;
};

export function BookHero({ work, sale, reading, favorite, returnPath, authorPath }: BookHeroProps) {
  const path = `/kitap/${work.slug}`;
  const from = returnPath ?? path;
  const facts = [
    { name: "Kategori", value: work.genre },
    { name: "Dil", value: "Türkçe" },
    ...(work.completion ? [{ name: "Yazım durumu", value: completionLabels[work.completion] }] : []),
    { name: "Toplam Bölüm", value: work.chapters.length },
    { name: "Toplam kelime", value: work.wordCount.toLocaleString("tr-TR") },
    { name: "Yayın kitap sayfası", value: work.pageCount },
    { name: "Profesyonel editör", value: reviewLabels[work.review] },
    { name: "Yayın tarihi", value: longDate(work.publishedAt) },
  ];

  return (
    <section className={styles.hero} aria-labelledby="kitap-basligi">
      <BookCover work={work} />

      <div>
        <p className={styles.eyebrow}>Okurların keşfettiği hikâye</p>
        <h1 className={styles.title} id="kitap-basligi">{work.title}</h1>
        {work.subtitle ? <p className={styles.subtitle}>{work.subtitle}</p> : null}
        <p className={styles.byline}>{authorPath ? <Link href={authorPath}>{work.author.name}</Link> : work.author.name}</p>

        <section className={styles.rating} aria-labelledby="icerik-sinifi">
          <div>
            <h2 id="icerik-sinifi">İçerik ve yaş sınıfı</h2>
            <strong>{ratings[work.rating].short}</strong>
          </div>
          {work.contentWarnings.length > 0 ? (
            <ul className={styles.tags} aria-label="İçerik uyarıları">
              {work.contentWarnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          ) : (
            <p>Yazar ek bir içerik uyarısı belirtmedi.</p>
          )}
          <Link href="/icerik-ve-yas-politikasi">Sınıflandırma ölçütlerini gör →</Link>
        </section>

        {sale ? <BookPrice sale={sale} /> : null}
        <div className={styles.actions}>
          {sale?.canBuy ? (
            <Link
              className={site.primary}
              href={withReturnPath(checkoutPath(work.slug), from)}
              prefetch={false}
            >
              {sale.total > 0 ? "Satın Al" : "Ücretsiz Edin"}
            </Link>
          ) : null}
          {reading ?? (
            <Link className={site.primary} href={withReturnPath(`/oku/${work.slug}/kapak`, from)} prefetch={false}>
              Okumaya Başla
            </Link>
          )}
          <Link className={site.secondary} href={withReturnPath(`${path}/pasaport`, from)}>
            Eser Pasaportu
          </Link>
          {favorite}
          <ShareDialog
            author={work.author.name}
            coverUrl={work.coverUrl}
            genre={work.genre}
            path={path}
            title={work.title}
          />
        </div>

        <dl className={styles.facts}>
          {facts.map((fact) => (
            <div key={fact.name}>
              <dt>{fact.name}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>

      </div>
    </section>
  );
}
