import type { Metadata } from "next";
import Link from "next/link";

import { IndexNav } from "@/components/book-index/IndexNav";
import { Explainer, IndexHero, IndexSection } from "@/components/book-index/IndexParts";
import { RankTable } from "@/components/book-index/RankTable";
import styles from "@/components/book-index/book-index.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import site from "@/components/ui/site.module.css";
import { insightPath } from "@/content/book-index";
import { yearOf } from "@/lib/book-index";
import { getTurkeyRanking } from "@/server/book-index/read";
import { indexImagePath, indexPageData } from "@/lib/book-index/structured-data";
import { listItems } from "@/lib/catalog/structured-data";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

/* Listeler gün içinde değişir; derleme sırasında veritabanına ihtiyaç duyulmaz. */
export const dynamic = "force-dynamic";

const previewRanks = 3;

export async function generateMetadata(): Promise<Metadata> {
  const { overview: page } = await siteText("bookIndex");
  const title = `${page.title} ${yearOf(await getTurkeyRanking())} | İlkOku`;
  return pageMetadata({
    title,
    description: page.seoDescription,
    path: page.path,
    image: { url: indexImagePath, alt: title },
  });
}

export default async function BookIndexPage() {
  const { insightPages, overview: page } = await siteText("bookIndex");
  const { observedAt, rows } = await getTurkeyRanking(previewRanks);
  const title = `${page.title} ${yearOf({ observedAt })}`;
  const views = [
    ...page.cards.map((card) => ({ name: card.label, path: card.href })),
    ...insightPages.map((insight) => ({ name: insight.name, path: insightPath(insight) })),
  ];

  return (
    <div className={styles.page}>
      <JsonLd
        data={indexPageData(
          { name: `İlkOku ${title}`, description: page.seoDescription, path: page.path, observedAt },
          listItems(views),
          [{ name: "Kitap Endeksi", path: page.path }],
        )}
      />

      <IndexNav current={page.path} row="views" />
      <IndexHero eyebrow={page.eyebrow} title={title} text={page.text} observedAt={observedAt} />

      <section className={styles.cards} aria-label="Endeks kapsamı">
        {page.cards.map((card) => (
          <Link key={card.href} href={card.href}>
            <span>{card.label}</span>
            <strong>{card.title}</strong>
            <small>{card.text}</small>
          </Link>
        ))}
      </section>

      <IndexNav current={page.path} row="analyses" />

      <IndexSection
        id="ilk-siralar"
        eyebrow={page.preview.eyebrow}
        title={page.preview.title}
        text={page.preview.text}
        link={<Link className={site.secondary} href={page.preview.link.href}>{page.preview.link.label}</Link>}
      >
        <RankTable rows={rows} />
      </IndexSection>

      {page.explainers.map((explainer) => (
        <Explainer key={explainer.title} {...explainer} />
      ))}
    </div>
  );
}
