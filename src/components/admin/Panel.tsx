import type { ReactNode } from "react";

import styles from "./admin.module.css";

type PanelProps = {
  eyebrow?: string;
  title: string;
  count?: number | string;
  id?: string;
  action?: ReactNode;
  children: ReactNode;
};

export const Panel = ({ eyebrow, title, count, id, action, children }: PanelProps) => (
  <section id={id} className={styles.panel}>
    <header>
      <div>
        {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
        <h2>{title}</h2>
      </div>
      {count === undefined ? null : <b>{count}</b>}
      {action}
    </header>
    {children}
  </section>
);

export type Metric = { label: string; value: number | string; text?: string };

export const Metrics = ({ items }: { items: Metric[] }) => (
  <dl className={styles.metrics}>
    {items.map(({ label, value, text }) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>
          <strong>{typeof value === "number" ? value.toLocaleString("tr-TR") : value}</strong>
          {text ? <small>{text}</small> : null}
        </dd>
      </div>
    ))}
  </dl>
);

export type Tone = "good" | "wait" | "bad" | "calm" | "plain";

export const Badge = ({ tone = "plain", children }: { tone?: Tone; children: ReactNode }) => (
  <span className={styles.badge} data-tone={tone}>
    {children}
  </span>
);

export type Fact = { label: string; value: ReactNode };

/** Kaydın bilgileri; boş olanların yerinde çizgi görünür. */
export const Facts = ({ items }: { items: Fact[] }) => (
  <dl className={styles.facts}>
    {items.map(({ label, value }) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value === null || value === undefined || value === "" ? "—" : value}</dd>
      </div>
    ))}
  </dl>
);

type NoticeProps = { title?: string; text: string; tone?: Tone; children?: ReactNode };

export const Notice = ({ title, text, tone, children }: NoticeProps) => (
  <div className={styles.notice} data-tone={tone}>
    {title ? <strong>{title}</strong> : null}
    <p>{text}</p>
    {children}
  </div>
);
