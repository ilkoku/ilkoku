import type { ReactNode } from "react";

import styles from "./help.module.css";

type HelpSectionProps = { eyebrow: string; title: string; text: string; children: ReactNode };

export function HelpSection({ eyebrow, title, text, children }: HelpSectionProps) {
  return (
    <section className={styles.section}>
      <header>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h2>{title}</h2>
        <p>{text}</p>
      </header>
      {children}
    </section>
  );
}
