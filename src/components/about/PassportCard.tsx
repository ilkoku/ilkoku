import { RoleIcon } from "@/components/audience/RoleIcon";

import styles from "./about.module.css";

type PassportCardProps = { label: string; caption: string; stages: readonly string[] };

/** Eser Pasaportu'nu anlatan süs kartı; aynı bilgi yanındaki metinde de var. */
export function PassportCard({ label, caption, stages }: PassportCardProps) {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.cardTop}>
        <RoleIcon role="writer" size={96} />
        <span>{label}</span>
      </div>
      <p>{caption}</p>
      <ul>
        {stages.map((stage) => <li key={stage}>{stage}</li>)}
      </ul>
    </div>
  );
}
