import Link from "next/link";

import site from "@/components/ui/site.module.css";

import styles from "./hub.module.css";

type PaginationProps = {
  label: string;
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
};

export function Pagination({ label, page, pageCount, hrefFor }: PaginationProps) {
  if (pageCount < 2) return null;

  return (
    <nav aria-label={label} className={styles.pagination}>
      {page > 1 ? <Link className={site.secondary} href={hrefFor(page - 1)} rel="prev">← Önceki</Link> : <span />}
      <span>
        {page} / {pageCount}
      </span>
      {page < pageCount ? <Link className={site.secondary} href={hrefFor(page + 1)} rel="next">Sonraki →</Link> : <span />}
    </nav>
  );
}
