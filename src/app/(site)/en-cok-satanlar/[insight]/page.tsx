import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { IndexNav } from "@/components/book-index/IndexNav";
import { Explainer, IndexHero, IndexSection } from "@/components/book-index/IndexParts";
import { InsightList } from "@/components/book-index/InsightList";
import { SourceSelect } from "@/components/book-index/SourceSelect";
import styles from "@/components/book-index/book-index.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import form from "@/components/ui/form.module.css";
import site from "@/components/ui/site.module.css";
import { insightPath } from "@/content/book-index";
import { yearOf } from "@/lib/book-index";
import { bookList, indexImagePath, indexPageData } from "@/lib/book-index/structured-data";
import type { SearchParams } from "@/lib/catalog/query";
import { pageMetadata } from "@/lib/metadata";
import { getInsight } from "@/server/book-index/read";
import { siteText } from "@/server/content/texts";

type Props = { params: Promise<{ insight: string }>; searchParams: Promise<SearchParams> };

const findPage = async (slug: string) =>
  (await siteText("bookIndex")).insightPages.find((page) => page.slug === slug);

const single = (value: string | string[] | undefined) => (typeof value === "string" ? value : "");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { } = await siteText("bookIndex");
  const page = await findPage((await params).insight);
  if (!page) return {};

  const title = `${page.seoTitle} ${yearOf(await getInsight(page.insight))} | İlkOku`;
  return pageMetadata({
    title,
    description: page.text,
    path: insightPath(page),
    image: { url: indexImagePath, alt: title },
  });
}

export default async function InsightPage({ params, searchParams }: Props) {
  const { insightMethod, overview } = await siteText("bookIndex");
  const page = await findPage((await params).insight);
  if (!page) notFound();

  const query = await searchParams;
  const search = single(query.q);
  const source = single(query.source);
  const path = insightPath(page);
  const { observedAt, sources, report } = await getInsight(page.insight);
  const { rows, summary } = report({ search, source });
  const year = yearOf({ observedAt });

  return (
    <div className={styles.page}>
      <JsonLd
        data={indexPageData(
          { name: `${page.seoTitle} ${year}`, description: page.text, path, observedAt },
          bookList(page.title, rows),
          [
            { name: "En Çok Satanlar", path: overview.path },
            { name: page.name, path },
          ],
        )}
      />

      <IndexNav current={path} row="views" />
      <IndexHero
        eyebrow={`${overview.eyebrow} · ${page.name}`}
        title={`${page.title} ${year}`}
        text={page.text}
        observedAt={observedAt}
      />

      <section className={styles.summary} aria-label="Trend özeti">
        {summary.map(({ label, value }) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </section>

      <IndexNav current={path} row="analyses" />

      <form className={form.filters} action={path}>
        <label className={form.field}>
          <span>Kitap / yazar ara</span>
          <input name="q" type="search" defaultValue={search} placeholder="Kitap veya yazar" />
        </label>
        <SourceSelect sources={sources} name="source" defaultValue={source} />
        <button className={site.primary} type="submit">Filtrele</button>
        {search || source ? <Link className={site.secondary} href={path}>Temizle</Link> : null}
      </form>

      <IndexSection id="liste" eyebrow={page.name} title={page.title} text={page.order}>
        <InsightList rows={rows} />
      </IndexSection>
      <Explainer
        eyebrow="Nasıl hesaplanıyor?"
        title={`${page.name} neyi gösterir?`}
        text={page.note ? [...insightMethod, page.note] : insightMethod}
      />
    </div>
  );
}
