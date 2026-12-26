import type { ReactNode } from "react";

import night from "@/components/account/night.module.css";

import styles from "./commerce.module.css";

type HeadingProps = { eyebrow: string; title: string; text?: string };

export function CommerceHero({ eyebrow, title, text, children }: HeadingProps & { children: ReactNode }) {
  return (
    <header className={styles.hero}>
      <div>
        <p className={night.eyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      <div className={styles.links}>{children}</div>
    </header>
  );
}

export function Panel({ eyebrow, title, text, badge, children }: HeadingProps & { badge?: string; children: ReactNode }) {
  return (
    <section className={styles.panel} aria-label={title}>
      <header>
        <div>
          <p className={night.eyebrow}>{eyebrow}</p>
          <h2>{title}</h2>
          {text ? <p>{text}</p> : null}
        </div>
        {badge ? <span className={styles.badge}>{badge}</span> : null}
      </header>
      {children}
    </section>
  );
}

type StepProps = HeadingProps & { badge: string; isOpen: boolean; children: ReactNode };

/** Satış akışının bir adımı; başlığına dokununca açılıp kapanır. */
export function Step({ eyebrow, title, text, badge, isOpen, children }: StepProps) {
  return (
    <details className={styles.step} open={isOpen}>
      <summary>
        <h2>
          <span className={night.eyebrow}>{eyebrow}</span>
          {title}
        </h2>
        <span className={styles.badge}>{badge}</span>
      </summary>
      <div className={styles.panel}>
        <p>{text}</p>
        {children}
      </div>
    </details>
  );
}

/** Ad ve değer çiftleri; `sums` tutarları sağa yaslı döküm olarak dizer. */
export function Facts({ items, layout = "facts" }: { items: Record<string, string>; layout?: "facts" | "sums" }) {
  return (
    <dl className={styles[layout]}>
      {Object.entries(items).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
