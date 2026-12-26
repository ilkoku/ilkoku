import type { Metadata } from "next";

import { IndexNav } from "@/components/book-index/IndexNav";
import { Explainer, IndexHero, IndexSection } from "@/components/book-index/IndexParts";
import { WorldTable } from "@/components/book-index/WorldTable";
import styles from "@/components/book-index/book-index.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { yearOf } from "@/lib/book-index";
import { getWorldRanking } from "@/server/book-index/read";
import { indexImagePath } from "@/lib/book-index/structured-data";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbs } from "@/lib/structured-data";
import { siteText } from "@/server/content/texts";

/* Listeler gün içinde değişir; derleme sırasında veritabanına ihtiyaç duyulmaz. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { world: page } = await siteText("bookIndex");
  const title = `${page.title} ${yearOf(await getWorldRanking())} | İlkOku`;
  return pageMetadata({
    title,
    description: page.seoDescription,
    path: page.path,
    image: { url: indexImagePath, alt: title },
  });
}

export default async function WorldRankingPage() {
  const { overview, world: page } = await siteText("bookIndex");
  const { observedAt, rows } = await getWorldRanking();

  return (
    <div className={styles.page}>
      <JsonLd
        data={breadcrumbs([
          { name: "En Çok Satanlar", path: overview.path },
          { name: "Dünya", path: page.path },
        ])}
      />

      <IndexNav current={page.path} row="views" />
      <IndexHero
        eyebrow={page.eyebrow}
        title={`${page.title} ${yearOf({ observedAt })}`}
        text={page.text}
        observedAt={observedAt}
      />
      <IndexSection id="liste" {...page.list}>
        <WorldTable
          rows={rows}
          missing={{
            sources: page.sourcesWithoutAuthors,
            notPublished: page.authorNotPublished,
            waiting: page.missingAuthor,
          }}
        />
      </IndexSection>
      <Explainer {...page.explainer} />
    </div>
  );
}
