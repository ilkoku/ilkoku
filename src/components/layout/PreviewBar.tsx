"use client";

import { usePathname } from "next/navigation";

import { contentHome, previewExit } from "@/content/cms/navigation";
import { previewBar as texts } from "@/content/cms/pages";

import styles from "./notices.module.css";

/** Önizlemede sitenin üstünde durur; düzenleme ekranında kaydetme düğmelerini örterdi. */
export function PreviewBar() {
  if (usePathname().startsWith(contentHome)) return null;
  return (
    <aside className={styles.preview}>
      <p>{texts.text}</p>
      <a href={previewExit}>{texts.back}</a>
    </aside>
  );
}
