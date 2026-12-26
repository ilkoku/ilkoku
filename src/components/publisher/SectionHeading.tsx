import type { ReactNode } from "react";

import night from "@/components/account/night.module.css";

import styles from "./publisher.module.css";

type SectionHeadingProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  text?: string;
  /** Başlığın sağındaki sayı. */
  children?: ReactNode;
};

export const SectionHeading = ({ id, eyebrow, title, text, children }: SectionHeadingProps) => (
  <header className={styles.heading}>
    <div>
      {eyebrow ? <p className={night.eyebrow}>{eyebrow}</p> : null}
      <h2 id={id}>{title}</h2>
      {text ? <p>{text}</p> : null}
    </div>
    {children}
  </header>
);
