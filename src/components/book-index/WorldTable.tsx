"use client";

import { useMemo, useState } from "react";

import form from "@/components/ui/form.module.css";
import type { WorldRow } from "@/lib/book-index";
import { byName, containsText } from "@/lib/search-text";

import styles from "./book-index.module.css";
import { MoreRows, useFirstRows } from "./MoreRows";
import { SourceSelect } from "./SourceSelect";

type WorldTableProps = {
  rows: readonly WorldRow[];
  /** Yazar adını hiç yayımlamayan kanallar ve yazarı bilinmeyen satırların metinleri. */
  missing: { sources: readonly string[]; notPublished: string; waiting: string };
};

export function WorldTable({ rows, missing }: WorldTableProps) {
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("");

  const sources = useMemo(() => [...new Set(rows.map((row) => row.source))].sort(byName), [rows]);
  const found = useMemo(
    () =>
      rows
        .filter((row) => !source || row.source === source)
        .filter((row) => containsText(search, row.title, row.author)),
    [rows, source, search],
  );
  const { rows: shown, rest, showMore } = useFirstRows(found, `${source}|${search}`);

  return (
    <>
      <div className={form.filters} role="search" aria-label="Dünya listesi süzgeçleri">
        <label className={form.field}>
          <span>Kitap / Yazar</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Kitap veya yazar ara"
          />
        </label>
        <SourceSelect sources={sources} value={source} onChange={setSource} />
      </div>

      <p className={styles.count} aria-live="polite">
        {found.length} sonuç
      </p>

      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Sıra</th>
              <th scope="col">Kitap</th>
              <th scope="col">Yazar</th>
              <th scope="col">Ülke / Kitap satış kanalı</th>
              <th scope="col">Dönem</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row, index) => {
              const opensGroup = shown[index - 1]?.rank !== row.rank;
              return (
                <tr key={`${row.source}|${row.rank}|${row.title}`} data-group={opensGroup && index > 0 ? "" : undefined}>
                  <td className={styles.rank}>
                    <span className={opensGroup ? undefined : styles.repeated}>{row.rank}</span>
                  </td>
                  <td className={styles.book}>
                    {row.url ? (
                      <a href={row.url} target="_blank" rel="noopener noreferrer">
                        {row.title}
                      </a>
                    ) : (
                      row.title
                    )}
                  </td>
                  <td data-label="Yazar">
                    {row.author ?? (missing.sources.includes(row.source) ? missing.notPublished : missing.waiting)}
                  </td>
                  <td className={styles.source} data-label="Kanal">
                    {row.source}
                  </td>
                  <td data-label="Dönem">{row.period}</td>
                </tr>
              );
            })}
            {found.length === 0 ? (
              <tr>
                <td className={styles.empty} colSpan={5}>
                  {rows.length === 0 ? "Bu liste şu an boş. Biraz sonra yeniden bak." : "Aramana uyan sonuç bulunamadı."}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <MoreRows rest={rest} onShow={showMore} />
    </>
  );
}
