"use client";

import { useState } from "react";

import site from "@/components/ui/site.module.css";

import styles from "./book-index.module.css";

const pageSize = 100;

/** Uzun listenin ilk yüz satırı; gerisi istenince eklenir, süzgeç değişince liste başa döner. */
export function useFirstRows<Row>(rows: readonly Row[], filterKey: string) {
  const [shown, setShown] = useState({ filterKey, count: pageSize });
  const count = shown.filterKey === filterKey ? shown.count : pageSize;

  return {
    rows: rows.slice(0, count),
    rest: Math.max(rows.length - count, 0),
    showMore: () => setShown({ filterKey, count: count + pageSize }),
  };
}

export const MoreRows = ({ rest, onShow }: { rest: number; onShow: () => void }) =>
  rest > 0 ? (
    <div className={styles.more}>
      <button type="button" className={site.secondary} onClick={onShow}>
        {Math.min(rest, pageSize)} satır daha göster
      </button>
      <span>{rest.toLocaleString("tr-TR")} satır kaldı</span>
    </div>
  ) : null;
