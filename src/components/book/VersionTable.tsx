import type { PassportRecord } from "@/lib/catalog";
import { dateTime } from "@/lib/format";

import styles from "./passport.module.css";

export function VersionTable({ versions }: { versions: PassportRecord["versions"] }) {
  return (
    <div className={styles.table} role="region" aria-label="Sürüm geçmişi tablosu" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col">Sürüm</th>
            <th scope="col">Kapsam</th>
            <th scope="col">Başlık</th>
            <th scope="col">Parmak izi</th>
            <th scope="col">Tarih</th>
          </tr>
        </thead>
        <tbody>
          {versions.map((version, index) => (
            <tr key={index}>
              <td data-label="Sürüm">{index + 1}</td>
              <td data-label="Kapsam">{version.scope === "work" ? "Eser bilgileri" : "Bölüm"}</td>
              <td data-label="Başlık">{version.title}</td>
              <td data-label="Parmak izi">
                <code>{version.hash}</code>
              </td>
              <td data-label="Tarih">
                <time dateTime={version.createdAt}>{dateTime(version.createdAt)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
