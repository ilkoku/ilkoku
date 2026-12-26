import type { ReactNode } from "react";

import styles from "./desk.module.css";

type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  text: string;
  /** Yapılacak işe götüren bağlantı. */
  children?: ReactNode;
};

export function EmptyState({ icon, title, text, children }: EmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      <span aria-hidden="true">{icon}</span>
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
