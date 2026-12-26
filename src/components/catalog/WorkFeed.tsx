import Link from "next/link";

import { JsonLd } from "@/components/seo/JsonLd";
import form from "@/components/ui/form.module.css";
import site from "@/components/ui/site.module.css";
import type { WorkSort } from "@/lib/catalog";
import { getWorks } from "@/server/catalog/listing";
import { filterHref, pageParam, readFilters, type SearchParams } from "@/lib/catalog/query";
import { collectionPage } from "@/lib/catalog/structured-data";

import { FilterFields } from "./FilterFields";
import { EmptyState, HubSection, HubShell } from "./HubShell";
import { Pagination } from "./Pagination";
import { WorkCards } from "./WorkCards";

type WorkFeedProps = {
  page: { path: string; eyebrow: string; title: string; description: string; empty: string };
  sort: WorkSort;
  query: SearchParams;
};

/** "Yeni yayımlananlar" ve "Son güncellenenler" akışları. */
export async function WorkFeed({ page, sort, query }: WorkFeedProps) {
  const filters = readFilters(query, sort);
  const isFiltered = Boolean(filters.search || filters.genre || filters.rating);
  const result = await getWorks(filters, pageParam(query.sayfa));

  return (
    <HubShell
      path={page.path}
      eyebrow={page.eyebrow}
      title={page.title}
      description={page.description}
      back={{ href: "/eserler", label: "Bütün eserlere dön" }}
    >
      <JsonLd data={collectionPage({ name: page.title, description: page.description, path: page.path }, result.works)} />

      <HubSection title="Yayındaki eserler" count={`${result.total} eser`}>
        <form action={`${page.path}#liste-basligi`} className={form.filters}>
          <FilterFields filters={filters} genres={result.genres} />
          <button className={site.primary} type="submit">Filtrele</button>
          {isFiltered ? <Link className={site.secondary} href={page.path}>Filtreleri temizle</Link> : null}
        </form>

        {result.works.length > 0 ? (
          <WorkCards
            works={result.works}
            returnPath={filterHref(page.path, filters, result.page)}
            dateLabel={sort === "updated" ? "Güncellendi" : "Yayımlandı"}
          />
        ) : (
          <EmptyState
            title={page.empty}
            text="Aramanı ya da süzgeçleri değiştirip yeniden dene."
            link={
              isFiltered
                ? { href: page.path, label: "Bu akıştaki tüm eserleri göster" }
                : { href: "/nasil-calisir#surec", label: "Eserin İlkOku’daki yolculuğunu öğren" }
            }
          />
        )}

        <Pagination
          label="Eser akışı sayfaları"
          page={result.page}
          pageCount={result.pageCount}
          hrefFor={(number) => filterHref(page.path, filters, number)}
        />
      </HubSection>
    </HubShell>
  );
}
