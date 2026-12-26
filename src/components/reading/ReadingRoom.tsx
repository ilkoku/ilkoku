"use client";

import type { CSSProperties, ReactNode } from "react";

import { defaultPreferences, preferencesKey, preferencesSchema } from "@/lib/reading/preferences";
import { useStored } from "@/lib/use-stored";

import styles from "./room.module.css";

type ReadingRoomProps = { trace: string; className?: string; children: ReactNode };

/** Karanlık okuyan okur, sayfa yüklenirken beyaz bir ekranla karşılaşmasın diye tema ilk çizimden önce yazılır. */
const themeBeforePaint = `try{const t=JSON.parse(localStorage.getItem(${JSON.stringify(preferencesKey)})).theme;if(/^(light|sepia|dark)$/.test(t))document.currentScript.parentElement.dataset.theme=t}catch{}`;

/** Kitabın okunduğu oda: okurun seçtiği tema yalnız kâğıdı değil bütün ekranı boyar. */
export function ReadingRoom({ trace, className = "", children }: ReadingRoomProps) {
  const [{ theme }] = useStored(preferencesKey, preferencesSchema, defaultPreferences);

  return (
    <div
      className={`${styles.room} ${className}`}
      data-theme={theme}
      data-layout="open"
      style={{ "--genre": trace } as CSSProperties}
      suppressHydrationWarning
    >
      {/* Betik yalnız sunucudan gelen sayfada çalışır; tarayıcıda sayfa değişirken tema zaten bilinir. */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: themeBeforePaint }}
      />
      {children}
    </div>
  );
}
