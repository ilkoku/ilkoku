import type { ReactNode } from "react";

import { BodyText } from "@/components/audience/BodyText";
import type { Body } from "@/lib/audience";

import styles from "./trust.module.css";

type SplitNoteProps = { label: string; title: string; body: Body; children: ReactNode; last?: boolean };

/** Solda küçük bir özet kutusu, sağda açıklaması; `last` sayfa sonuna yaklaşan boşluğu verir. */
export function SplitNote({ label, title, body, children, last }: SplitNoteProps) {
  return (
    <section className={styles.splitNote} data-last={last ? "" : undefined}>
      <div>{children}</div>
      <article>
        <p className={styles.cardLabel}>{label}</p>
        <h2 className={styles.cardTitle}>{title}</h2>
        <BodyText body={body} />
      </article>
    </section>
  );
}
