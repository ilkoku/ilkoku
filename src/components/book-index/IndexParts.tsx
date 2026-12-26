import type { ReactNode } from "react";

import { dateTime } from "@/lib/format";

import styles from "./book-index.module.css";

type IndexHeroProps = {
  eyebrow: string;
  title: string;
  text: string;
  observedAt: string | null;
  /** Tarihin önüne yazılan kısa bilgi. */
  scope?: string;
};

export function IndexHero({ eyebrow, title, text, observedAt, scope }: IndexHeroProps) {
  return (
    <header className={styles.hero}>
      <span className={styles.eyebrow}>{eyebrow}</span>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.lead}>{text}</p>
      {observedAt ? (
        <p className={styles.freshness}>
          {scope ? `${scope} · ` : null}
          Son veri güncellemesi: <time dateTime={observedAt}>{dateTime(observedAt)}</time>
        </p>
      ) : null}
    </header>
  );
}

type IndexSectionProps = {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  link?: ReactNode;
  children: ReactNode;
};

export function IndexSection({ id, eyebrow, title, text, link, children }: IndexSectionProps) {
  return (
    <section className={styles.section} id={id} aria-labelledby={`${id}-basligi`}>
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>{eyebrow}</span>
          <h2 id={`${id}-basligi`}>{title}</h2>
          <p>{text}</p>
        </div>
        {link}
      </div>
      {children}
    </section>
  );
}

export function Explainer({ eyebrow, title, text }: { eyebrow: string; title: string; text: readonly string[] }) {
  return (
    <section className={styles.explainer}>
      <div>
        <span className={styles.eyebrow}>{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      <div>
        {text.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
