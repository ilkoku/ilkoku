import Link from "next/link";

import type { Page } from "@/lib/reader/types";

import styles from "./reader-lists.module.css";

export type Paging = Pick<Page<unknown>, "total" | "page" | "pageCount">;

/** Listenin üstünde kaç kayıt bulunduğu ve hangilerinin göründüğü. */
export function ResultCount({ results, pageSize, noun }: { results: Paging; pageSize: number; noun: string }) {
  const { total, page } = results;
  const start = (page - 1) * pageSize + 1;

  return (
    <section id="sonuclar" className={styles.results} aria-live="polite">
      <p>Sonuç</p>
      <h2>
        {total} {noun}
      </h2>
      {total > 0 ? (
        <small>
          {start}–{Math.min(total, start + pageSize - 1)} arası gösteriliyor.
        </small>
      ) : null}
    </section>
  );
}

type PagesProps = Pick<Paging, "page" | "pageCount"> & { hrefOf: (page: number) => string };

export function Pages({ page, pageCount, hrefOf }: PagesProps) {
  if (pageCount <= 1) return null;

  return (
    <nav className={styles.pages} aria-label="Sayfalar">
      {page > 1 ? <Link href={hrefOf(page - 1)}>← Önceki</Link> : <span />}
      <span>
        {page} / {pageCount}
      </span>
      {page < pageCount ? <Link href={hrefOf(page + 1)}>Sonraki →</Link> : <span />}
    </nav>
  );
}
