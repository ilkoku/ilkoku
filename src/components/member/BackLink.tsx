"use client";

import { useGoBack } from "@/lib/use-go-back";

import styles from "./notifications.module.css";

export function BackLink() {
  const goBack = useGoBack("/calisma-alanim");
  return (
    <button type="button" className={styles.back} onClick={goBack}>
      <span aria-hidden="true">←</span> Geri
    </button>
  );
}
