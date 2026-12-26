import type { InsightRow } from "@/lib/book-index";

import styles from "./book-index.module.css";

export function InsightList({ rows }: { rows: readonly InsightRow[] }) {
  if (rows.length === 0) {
    return <div className={styles.empty}>Bu filtrelerle eşleşen doğrulanmış trend kaydı yok.</div>;
  }

  return (
    <ol className={styles.insights}>
      {rows.map((row, index) => (
        <li key={`${row.title}|${row.author}`}>
          <span className={styles.position}>{index + 1}</span>
          <div className={styles.entry}>
            <strong>{row.title}</strong>
            <span>{row.author ?? "Yazar bilgisi bekleniyor"}</span>
            <ul>
              {row.evidence.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className={styles.result}>
            <strong>{row.result}</strong>
            <span>{row.detail}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
