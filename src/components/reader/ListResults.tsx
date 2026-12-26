import Link from "next/link";
import type { ReactNode } from "react";

import type { ListPage } from "@/content/reader";
import { activeFilters, listHref, type ListFilters } from "@/lib/reader/filters";

import { Pages, ResultCount, type Paging } from "./Paging";
import styles from "./reader-lists.module.css";

type ListResultsProps = {
  page: ListPage;
  filters: ListFilters;
  results: Paging;
  pageSize: number;
  /** Boş listede açıklamanın altına konan bağlantı. */
  emptyLink?: { label: string; href: string };
  children: ReactNode;
};

/** Sonuç sayısı, liste ve sayfalar; hiç sonuç yoksa nedenini söyler. */
export function ListResults({ page, filters, results, pageSize, emptyLink, children }: ListResultsProps) {
  const empty = activeFilters(page, { ...filters, sort: page.sorts[0].value }).length > 0 ? page.noMatch : page.empty;

  return (
    <>
      <ResultCount results={results} pageSize={pageSize} noun={page.noun} />
      {results.total > 0 ? (
        children
      ) : (
        <section className={styles.empty}>
          <h2>{empty.title}</h2>
          <p>{empty.text}</p>
          {emptyLink ? <Link href={emptyLink.href}>{emptyLink.label}</Link> : null}
        </section>
      )}
      <Pages page={results.page} pageCount={results.pageCount} hrefOf={(target) => listHref(page, { ...filters, page: target })} />
    </>
  );
}
