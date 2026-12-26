import Link from "next/link";

import { BodyText } from "@/components/audience/BodyText";
import { RoleIcon } from "@/components/audience/RoleIcon";
import type { Statement } from "@/lib/audience";

import styles from "./trust.module.css";

type StatementCardProps = {
  item: Statement;
  /** row: simge solda, metin sağda. */
  layout?: "row";
};

/** Politika sayfalarında tek bir ilkeyi anlatan büyük başlıklı kart. */
export function StatementCard({ item, layout }: StatementCardProps) {
  const { body, label, link, night, role, title } = item;

  return (
    <article className={styles.card} id={item.id} data-layout={layout} data-night={night ? "" : undefined}>
      {role ? <RoleIcon role={role} size={64} /> : null}
      <div>
        {label ? <p className={styles.cardLabel}>{label}</p> : null}
        <h2 className={styles.cardTitle}>{title}</h2>
        <BodyText body={body} />
        {link ? <Link className={styles.cardLink} href={link.href}>{link.label} →</Link> : null}
      </div>
    </article>
  );
}
