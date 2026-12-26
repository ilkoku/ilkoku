import type { ReactNode } from "react";

import styles from "./account.module.css";

type AccountCardProps = {
  eyebrow: string;
  title: string;
  text: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AccountCard({ eyebrow, title, text, children, footer }: AccountCardProps) {
  return (
    <section className={styles.card} aria-labelledby="form-basligi">
      <header>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h2 id="form-basligi">{title}</h2>
        <p>{text}</p>
      </header>
      {children}
      {footer ? <p className={styles.switch}>{footer}</p> : null}
    </section>
  );
}
