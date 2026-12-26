import type { Metadata } from "next";

import { IndexNav } from "@/components/book-index/IndexNav";
import { Explainer, IndexHero, IndexSection } from "@/components/book-index/IndexParts";
import { RankTable } from "@/components/book-index/RankTable";
import styles from "@/components/book-index/book-index.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { yearOf } from "@/lib/book-index";
import { getTurkeyRanking } from "@/server/book-index/read";
import { bookList, indexImagePath, indexPageData } from "@/lib/book-index/structured-data";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

/* Listeler gün içinde değişir; derleme sırasında veritabanına ihtiyaç duyulmaz. */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { turkey: page } = await siteText("bookIndex");
  const title = `${page.title} ${yearOf(await getTurkeyRanking())} | İlkOku`;
  return pageMetadata({
    title,
    description: page.seoDescription,
    path: page.path,
    image: { url: indexImagePath, alt: title },
  });
}

export default async function TurkeyRankingPage() {
  const { overview, turkey: page } = await siteText("bookIndex");
  const { observedAt, rows } = await getTurkeyRanking();

  return (
    <div className={styles.page}>
      <JsonLd
        data={indexPageData(
          {
            name: `İlkOku Türkiye Kitap Endeksi · ${yearOf({ observedAt })}`,
            description: page.seoDescription,
            path: page.path,
            observedAt,
          },
          bookList(page.title, rows),
          [
            { name: "En Çok Satanlar", path: overview.path },
            { name: "Türkiye", path: page.path },
          ],
        )}
      />

      <IndexNav current={page.path} row="views" />
      <IndexHero
        eyebrow={page.eyebrow}
        title={`${page.title} ${yearOf({ observedAt })}`}
        text={page.text}
        observedAt={observedAt}
      />
      <IndexNav current={page.path} row="analyses" />

      <IndexSection id="liste" {...page.list}>
        <RankTable rows={rows} />
      </IndexSection>
      <Explainer {...page.explainer} />
    </div>
  );
}
