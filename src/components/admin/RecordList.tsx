import type { ReactNode } from "react";

import styles from "./admin.module.css";

type RecordListProps<Row> = { rows: Row[]; empty: string; children: (row: Row) => ReactNode };

export const RecordList = <Row extends { id: string }>({ rows, empty, children }: RecordListProps<Row>) =>
  rows.length > 0 ? (
    <ul className={styles.records}>
      {rows.map((row) => (
        <li key={row.id}>{children(row)}</li>
      ))}
    </ul>
  ) : (
    <p className={styles.empty}>{empty}</p>
  );
