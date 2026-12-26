import type { } from "next";

import { IndexNav } from "@/components/book-index/IndexNav";
import { Explainer, IndexHero, IndexSection } from "@/components/book-index/IndexParts";
import { NewReleaseTable } from "@/components/book-index/NewReleaseTable";
import styles from "@/components/book-index/book-index.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { getNewReleases } from "@/server/book-index/read";
import { indexImagePath } from "@/lib/book-index/structured-data";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbs } from "@/lib/structured-data";
import { siteText } from "@/server/content/texts";

/* Listeler gün içinde değişir; derleme sırasında veritabanına ihtiyaç duyulmaz. */
export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const { newReleases: page } = await siteText("bookIndex");
  return pageMetadata({
  title: page.seoTitle,
  description: page.seoDescription,
  path: page.path,
  image: { url: indexImagePath, alt: page.seoTitle },
});
}

export default async function NewReleasesPage() {
  const { newReleases: page } = await siteText("bookIndex");
  const { observedAt, rows } = await getNewReleases();
  const sourceCount = new Set(rows.flatMap((row) => row.sources.map(({ name }) => name))).size;

  return (
    <div className={styles.page}>
      <JsonLd data={breadcrumbs([{ name: "Yeni Çıkanlar", path: page.path }])} />

      <IndexNav current={page.path} row="views" />
      <IndexHero
        eyebrow={page.eyebrow}
        title={page.title}
        text={page.text}
        observedAt={observedAt}
        scope={`${sourceCount} doğrulanmış kitap satış kanalı · ${rows.length} güncel kayıt`}
      />
      <IndexSection id="liste" {...page.list}>
        <NewReleaseTable rows={rows} />
      </IndexSection>
      <Explainer {...page.explainer} />
    </div>
  );
}
