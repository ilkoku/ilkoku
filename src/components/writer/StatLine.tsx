import type { ReactNode } from "react";

import styles from "./desk.module.css";

type Stat = { label: string; value: ReactNode; note?: string };

/** Yan yana sayılar, tek satırda. Sayfanın sonundaysa üstüne ayırıcı çizgi gelir. */
export function StatLine({ stats, label, isRuled = false }: { stats: Stat[]; label?: string; isRuled?: boolean }) {
  return (
    <dl className={styles.statLine} data-ruled={isRuled} aria-label={label}>
      {stats.map(({ label: name, value, note }) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{typeof value === "number" ? value.toLocaleString("tr-TR") : value}</dd>
          {note ? <dd>{note}</dd> : null}
        </div>
      ))}
    </dl>
  );
}
