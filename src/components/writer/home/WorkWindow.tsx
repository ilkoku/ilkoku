"use client";

import type { ReactNode } from "react";

import type { Background } from "@/lib/writer/atmosphere/background";
import { moodStyle, type Mood } from "@/lib/writer/atmosphere/moods";
import { defaultDeskSettings, type DeskSettings } from "@/lib/writer/desk-settings";

import { OwnBackground } from "../atmosphere/OwnBackground";
import { Scene } from "../atmosphere/Scene";
import { useMediaQuery } from "../editor/use-media-query";
import styles from "./home.module.css";

type WorkWindowProps = {
  mood: Mood;
  /** Yazarın yazı ekranı; pencere de aynı ayarlarla görünür. */
  desk: { settings: DeskSettings | null; background: Background | null };
  children: ReactNode;
};

/** Eserin yazı ekranına açılan pencere: aynı sahne, aynı kâğıt. */
export function WorkWindow({ mood, desk, children }: WorkWindowProps) {
  const { atmosphere, accessibility } = desk.settings ?? defaultDeskSettings;
  const wantsStillness = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isSoft = atmosphere.level === "soft";
  const hasScene = atmosphere.level !== "off" && !accessibility.highContrast;

  return (
    <div className={styles.window} style={moodStyle(mood)}>
      {hasScene && desk.background ? <OwnBackground background={desk.background} isSoft={isSoft} /> : null}
      {hasScene && !desk.background && mood.scene ? (
        <Scene
          name={mood.scene}
          isSoft={isSoft}
          hasMotion={atmosphere.hasMotion && !accessibility.stillness && !wantsStillness}
          answers={0}
        />
      ) : null}
      {children}
    </div>
  );
}
