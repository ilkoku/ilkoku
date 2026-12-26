import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ExampleShowcase } from "@/components/catalog/ExampleShowcase";
import { FilterFields } from "@/components/catalog/FilterFields";
import { LibraryCard } from "@/components/catalog/LibraryCard";
import { Pagination } from "@/components/catalog/Pagination";
import styles from "@/components/catalog/library.module.css";
import { EmptyState } from "@/components/catalog/HubShell";
import { JsonLd } from "@/components/seo/JsonLd";
import form from "@/components/ui/form.module.css";
import site from "@/components/ui/site.module.css";
import { getWorks } from "@/server/catalog/listing";
import { filterHref, pageParam, readFilters, type SearchParams } from "@/lib/catalog/query";
import { collectionPage } from "@/lib/catalog/structured-data";
import { rssPath } from "@/lib/feeds";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

type Props = { searchParams: Promise<SearchParams> };

const hasFilters = (query: SearchParams) =>
  Boolean(query.arama || query.tur || query.hitap || query.siralama || query.sayfa);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { worksPage: page } = await siteText("works");
  const metadata = pageMetadata({
    title: page.seoTitle,
    description: page.seoDescription,
    path: page.path,
    indexed: !hasFilters(await searchParams),
  });
  return { ...metadata, alternates: { ...metadata.alternates, types: { "application/rss+xml": rssPath } } };
}

export default async function WorksPage({ searchParams }: Props) {
  const { worksPage: page } = await siteText("works");
  const query = await searchParams;
  const filters = readFilters(query);
  const library = await getWorks(filters, pageParam(query.sayfa));
  const hrefFor = (number: number) => filterHref(page.path, filters, number, true);
  const { journey, promise } = page;

  return (
    <div className={styles.library}>
      <JsonLd
        data={collectionPage(
          { name: "İlkOku keşfe açık eserler", description: page.seoDescription, path: page.path },
          library.works,
        )}
      />

      <section className={styles.hero}>
        <div>
          <p className={site.eyebrow}>{page.eyebrow}</p>
          <h1 className={styles.title}>{page.title}</h1>
          <p className={styles.lead}>{page.description}</p>
        </div>
        <aside className={styles.promise} aria-label="Kütüphane yayın ilkeleri">
          <Image
            src="/trust-pages/content-age-policy.webp"
            alt=""
            width={1600}
            height={1200}
            priority
            sizes="(max-width: 52rem) 100vw, 640px"
          />
          <strong>{promise.title}</strong>
          {promise.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </aside>
      </section>

      <nav aria-label="Eser keşif yolları" className={styles.routes}>
        {page.routes.map((route) => (
          <Link key={route.href} href={route.href}>
            <strong>{route.title}</strong>
            <span>{route.text} →</span>
          </Link>
        ))}
      </nav>

      <section className={styles.catalog} id="eser-listesi" aria-labelledby="eser-listesi-basligi">
        <div className={site.shell}>
          <header className={styles.heading}>
            <div>
              <p className={site.eyebrow}>KEŞFET</p>
              <h2 className={site.title} id="eser-listesi-basligi">Keşfe açık eserler</h2>
            </div>
            <span className={styles.count}>{library.total} eser</span>
          </header>

          <form action={`${page.path}#eser-listesi`} className={form.filters}>
            <FilterFields filters={filters} genres={library.genres} />
            <label className={form.field}>
              <span>Sıralama</span>
              <select name="siralama" defaultValue={filters.sort}>
                <option value="newest">En yeni yayınlanan</option>
                <option value="updated">Son güncellenen</option>
              </select>
            </label>
            <button className={site.primary} type="submit">Eserleri getir</button>
            {hasFilters(query) ? <Link className={site.secondary} href={page.path}>Filtreleri temizle</Link> : null}
          </form>

          {library.works.length > 0 ? (
            <div className={styles.grid}>
              {library.works.map((work) => (
                <LibraryCard key={work.slug} work={work} returnPath={hrefFor(library.page)} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Bu ölçütlerde keşfe açık eser bulunamadı."
              text="Yeni yayınlar eklendiğinde bu katalog otomatik güncellenir."
              link={
                hasFilters(query)
                  ? { href: page.path, label: "Tüm keşfe açık eserleri göster" }
                  : { href: "/kayit?rol=writer", label: "İlk eserini yayımlamaya başla" }
              }
            />
          )}

          <Pagination label="Eser sayfaları" page={library.page} pageCount={library.pageCount} hrefFor={hrefFor} />
        </div>
      </section>

      <section className={styles.journey}>
        <div className={site.shell}>
          <p className={site.eyebrow}>{journey.eyebrow}</p>
          <h2 className={site.title}>{journey.title}</h2>
          <ol>
            {journey.steps.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ExampleShowcase />
    </div>
  );
}
