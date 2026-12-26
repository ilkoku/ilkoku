"use client";

import { useMemo, useState } from "react";

import form from "@/components/ui/form.module.css";
import type { NewRelease } from "@/lib/book-index";
import { byName, containsText } from "@/lib/search-text";

import styles from "./book-index.module.css";
import { MoreRows, useFirstRows } from "./MoreRows";
import { SourceSelect } from "./SourceSelect";

const positionIn = (row: NewRelease, source: string) =>
  row.sources.find(({ name }) => name === source)?.position ?? Infinity;

export function NewReleaseTable({ rows }: { rows: readonly NewRelease[] }) {
  const [source, setSource] = useState("");
  const [search, setSearch] = useState("");
  const [sharedOnly, setSharedOnly] = useState(false);

  const sources = useMemo(
    () => [...new Set(rows.flatMap((row) => row.sources.map(({ name }) => name)))].sort(byName),
    [rows],
  );

  const found = useMemo(() => {
    const matching = rows
      .filter((row) => !source || row.sources.some(({ name }) => name === source))
      .filter((row) => !sharedOnly || row.sources.length > 1)
      .filter((row) => containsText(search, row.title, row.author, row.publisher));

    // Kanal seçilmediyse satırlar zaten listedeki konuma göre sıralı gelir.
    return source ? matching.sort((a, b) => positionIn(a, source) - positionIn(b, source)) : matching;
  }, [rows, source, search, sharedOnly]);

  const { rows: shown, rest, showMore } = useFirstRows(found, `${source}|${search}|${sharedOnly}`);

  return (
    <>
      <div className={form.filters} role="search" aria-label="Yeni çıkan kitap süzgeçleri">
        <SourceSelect sources={sources} value={source} onChange={setSource} />
        <label className={form.field}>
          <span>Kitap, yazar veya yayınevi</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Ara" />
        </label>
        <label className={styles.checkbox}>
          <input type="checkbox" checked={sharedOnly} onChange={(event) => setSharedOnly(event.target.checked)} />
          <span>Birden fazla kitap satış kanalında görünenleri göster</span>
        </label>
      </div>

      <p className={styles.count} aria-live="polite">
        {found.length} kayıt gösteriliyor
      </p>

      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Kitap</th>
              <th scope="col">Yazar</th>
              <th scope="col">Yayınevi</th>
              <th scope="col">Kitap satış kanalı · listedeki konum</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={`${row.title}|${row.sources[0].name}|${row.sources[0].position}`}>
                <td className={styles.book}>{row.title}</td>
                <td data-label="Yazar">{row.author ?? "—"}</td>
                <td data-label="Yayınevi">{row.publisher ?? "—"}</td>
                <td className={styles.tags} data-label="Kanal">
                  {row.sources.map(({ name, position }) => (
                    <span key={name}>
                      {name}: {position}
                    </span>
                  ))}
                </td>
              </tr>
            ))}
            {found.length === 0 ? (
              <tr>
                <td className={styles.empty} colSpan={4}>
                  {rows.length === 0 ? "Bu liste şu an boş. Biraz sonra yeniden bak." : "Aramana uyan kayıt bulunamadı."}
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
