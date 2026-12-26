"use client";

import { openPreferencesEvent } from "@/lib/privacy";

import styles from "./consent-banner.module.css";

/** Verilen çerez iznini değiştirme düğmesi; pencere kullanılmıyorsa görünmez. */
export function PreferencesButton({ label }: { label: string }) {
  return (
    <button type="button" className={styles.change} onClick={() => window.dispatchEvent(new Event(openPreferencesEvent))}>
      {label}
    </button>
  );
}
