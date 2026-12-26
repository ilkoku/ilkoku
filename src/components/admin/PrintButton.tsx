"use client";

import styles from "./admin.module.css";

export const PrintButton = ({ label }: { label: string }) => (
  <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => window.print()}>
    {label}
  </button>
);
