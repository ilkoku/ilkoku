"use client";

import { useMemo, useState } from "react";

import form from "@/components/ui/form.module.css";
import site from "@/components/ui/site.module.css";
import type { RankRow, RankSource } from "@/lib/book-index";
import { byName, containsText } from "@/lib/search-text";

import styles from "./book-index.module.css";
import { MoreRows, useFirstRows } from "./MoreRows";
import { SourceSelect } from "./SourceSelect";

const noFilters = { search: "", source: "", rank: "" };

function movement({ move }: RankSource) {
  if (!move) return "—";
  if (move === "new") return "Yeni";
  return move > 0 ? `↑ ${move} sıra` : `↓ ${-move} sıra`;
}

const movements = ({ sources }: RankRow) =>
  sources.length === 1
    ? movement(sources[0])
    : sources.map((source) => `${source.name}: ${movement(source)}`).join(" · ");

export function RankTable({ rows }: { rows: readonly RankRow[] }) {
  const [filters, setFilters] = useState(noFilters);
  const change = (changed: Partial<typeof noFilters>) => setFilters({ ...filters, ...changed });

  const options = useMemo(
    () => ({
      sources: [...new Set(rows.flatMap((row) => row.sources.map(({ name }) => name)))].sort(byName),
      ranks: [...new Set(rows.map((row) => row.rank))],
    }),
    [rows],
  );

  const found = useMemo(
    () =>
      rows
        .filter((row) => !filters.rank || row.rank === Number(filters.rank))
        .filter((row) => !filters.source || row.sources.some(({ name }) => name === filters.source))
        .filter((row) => containsText(filters.search, row.title, row.author)),
    [rows, filters],
  );

  const { rows: shown, rest, showMore } = useFirstRows(found, Object.values(filters).join("|"));

  return (
    <>
      <div className={form.filters} role="search" aria-label="Çok satan kitaplar süzgeçleri">
        <label className={form.field}>
          <span>Kitap / Yazar</span>
          <input
            type="search"
            value={filters.search}
            onChange={(event) => change({ search: event.target.value })}
            placeholder="Kitap veya yazar ara"
          />
        </label>
        <SourceSelect sources={options.sources} value={filters.source} onChange={(source) => change({ source })} />
        <label className={form.field}>
          <span>Sıra</span>
          <select value={filters.rank} onChange={(event) => change({ rank: event.target.value })}>
            <option value="">Tüm sıralar</option>
            {options.ranks.map((rank) => (
              <option key={rank}>{rank}</option>
            ))}
          </select>
        </label>
        <button
          className={site.secondary}
          type="button"
          disabled={!filters.search && !filters.source && !filters.rank}
          onClick={() => setFilters(noFilters)}
        >
          Temizle
        </button>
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
              <th scope="col">Kitap satış kanalı</th>
              <th scope="col">Hareket</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row, index) => {
              const opensGroup = shown[index - 1]?.rank !== row.rank;
              return (
                <tr
                  key={`${row.rank}|${row.title}|${row.sources[0].name}`}
                  data-group={opensGroup && index > 0 ? "" : undefined}
                >
                  <td className={styles.rank}>
                    <span className={opensGroup ? undefined : styles.repeated}>{row.rank}</span>
                  </td>
                  <td className={styles.book}>{row.title}</td>
                  <td data-label="Yazar">{row.author ?? "Yazar bilgisi bekleniyor"}</td>
                  <td className={styles.source} data-label="Kanal">{row.sources.map(({ name }) => name).join(" · ")}</td>
                  <td className={styles.movement} data-label="Hareket">{movements(row)}</td>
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
