import type { ReactNode } from "react";

import styles from "./admin.module.css";

type PageHeadingProps = { eyebrow: string; title: string; text?: string; children?: ReactNode };

/** Sayfa başlığı; sağında sayfanın bağlantıları durur. */
export const PageHeading = ({ eyebrow, title, text, children }: PageHeadingProps) => (
  <header className={styles.heading}>
    <div>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h1>{title}</h1>
      {text ? <p>{text}</p> : null}
    </div>
    {children ? <nav aria-label="Sayfa bağlantıları">{children}</nav> : null}
  </header>
);
