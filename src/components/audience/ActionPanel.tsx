import Link from "next/link";

import type { ActionPanel as ActionPanelContent } from "@/lib/audience";

import styles from "./audience.module.css";
import { BodyText } from "./BodyText";
import { RoleIcon } from "./RoleIcon";

type ActionPanelProps = {
  panel: ActionPanelContent;
  /** inline: bir ızgaranın içinde durur; last: sayfa sonuna yaklaşır. */
  placement?: "inline" | "last";
};

/** Rol simgesi, kısa metin ve düğmelerden oluşan ortalı çağrı alanı. */
export function ActionPanel({ panel, placement }: ActionPanelProps) {
  const { primary, secondary } = panel;

  return (
    <section className={styles.panel} id={panel.id} data-placement={placement}>
      <RoleIcon role={panel.role} size={112} />
      <div>
        <p className={styles.eyebrow}>{panel.label}</p>
        <h2>{panel.title}</h2>
        <BodyText body={panel.body} />
        {primary ? (
          <div className={styles.actions} data-cta="trust_cta">
            <Link className={styles.primary} href={primary.href}>
              {primary.label} <span aria-hidden="true">→</span>
            </Link>
            {secondary ? (
              <Link className={styles.secondary} href={secondary.href}>{secondary.label}</Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
