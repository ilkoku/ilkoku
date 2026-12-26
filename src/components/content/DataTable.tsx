import styles from "./data-table.module.css";

type DataTableProps = {
  label: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  /** Uzun cümleli hücreler dar ekranda daralmak yerine yana kayar. */
  wide?: boolean;
};

/** Dar ekranda kendi içinde yana kayan tablo; ilk sütun satır başlığıdır. */
export function DataTable({ label, columns, rows, wide }: DataTableProps) {
  return (
    <div className={styles.tableFrame} data-wide={wide ? "" : undefined} role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {columns.map((column) => <th key={column} scope="col">{column}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(([heading, ...cells]) => (
            <tr key={heading}>
              <th scope="row">{heading}</th>
              {cells.map((cell, index) => <td key={columns[index + 1]}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
