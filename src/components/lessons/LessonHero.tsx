import type { ReactNode } from "react";

import styles from "./lesson.module.css";

type LessonHeroProps = {
  eyebrow: string;
  title: string;
  lead: string;
  summary: string;
  children?: ReactNode;
};

export function LessonHero({ eyebrow, title, lead, summary, children }: LessonHeroProps) {
  return (
    <header className={styles.hero}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h1>{title}</h1>
      <p className={styles.lead}>{lead}</p>
      <p className={styles.summary}>{summary}</p>
      {children}
    </header>
  );
}
