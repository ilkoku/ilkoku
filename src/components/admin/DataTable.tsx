import Link from "next/link";
import type { ReactNode } from "react";

import type { AdminPage } from "@/lib/admin/filters";

import styles from "./admin.module.css";

export type Column<Row> = { title: string; cell: (row: Row) => ReactNode; /** Tablo yana kaydığında görünür kalan işlem sütunu. */ isPinned?: true };

/** Sayfalı bir listenin satır türü. */
export type RowOf<List extends (...parameters: never[]) => Promise<{ rows: unknown[] }>> = Awaited<
  ReturnType<List>
>["rows"][number];

type DataTableProps<Row> = { label: string; columns: Column<Row>[]; rows: Row[]; empty: string };

/** Dar ekranda sayfa değil, tablonun kendisi yana kayar; telefonda satırlar kart olur. */
export function DataTable<Row extends { id: string }>({ label, columns, rows, empty }: DataTableProps<Row>) {
  if (rows.length === 0) return <p className={styles.empty}>{empty}</p>;

  return (
    <div className={styles.table} role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {columns.map(({ title, isPinned }) => (
              <th key={title} scope="col" data-pinned={isPinned}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map(({ title, cell, isPinned }) => (
                <td key={title} data-label={title} data-pinned={isPinned}>{cell(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type PagerProps = { list: AdminPage<unknown>; noun: string; hrefOf: (page: number) => string };

export function Pager({ list: { total, page, pageCount, pageSize }, noun, hrefOf }: PagerProps) {
  if (total === 0) return null;
  const first = (page - 1) * pageSize + 1;

  return (
    <nav className={styles.pager} aria-label="Sayfalar">
      <p>
        {first}–{Math.min(total, first + pageSize - 1)} / {total.toLocaleString("tr-TR")} {noun}
      </p>
      {page > 1 ? <Link href={hrefOf(page - 1)}>← Önceki</Link> : <span>← Önceki</span>}
      <strong>
        {page} / {pageCount}
      </strong>
      {page < pageCount ? <Link href={hrefOf(page + 1)}>Sonraki →</Link> : <span>Sonraki →</span>}
    </nav>
  );
}

type EntryProps = { title: ReactNode; href?: string; notes?: (string | null | undefined | false)[] };

/** Bir başlık ve altında küçük satırlar; boş satırlar atlanır. */
export const Entry = ({ title, href, notes = [] }: EntryProps) => (
  <div className={styles.person}>
    <strong>{href ? <Link href={href}>{title}</Link> : title}</strong>
    {notes.map((note) => (note ? <small key={note}>{note}</small> : null))}
  </div>
);

type PersonProps = { name: string; email?: string; note?: string; href?: string };

/** Tablo hücresinde kişi ya da kayıt: ad, altında e-posta ve küçük not. */
export const Person = ({ name, email, note, href }: PersonProps) => (
  <div className={styles.person}>
    <strong>{href ? <Link href={href}>{name}</Link> : name}</strong>
    {email ? <span>{email}</span> : null}
    {note ? <small>{note}</small> : null}
  </div>
);
