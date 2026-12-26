"use client";

import { accessibility } from "@/content/accessibility";

import styles from "./controls.module.css";
import type { Speech } from "./use-speech";

const texts = accessibility.speech;

/** Okurken ya da dinlerken ekranda kalan küçük kutu: durum ve durdurma düğmesi hep el altındadır. */
export function SpeechStatus({ speech }: { speech: Speech }) {
  const { mode, guess, stop } = speech;
  if (mode === "idle") return null;
  return (
    <div className={styles.status} data-tools="true">
      {mode === "listening" ? <p aria-live="off">{guess || texts.listening}</p> : null}
      <button type="button" onClick={stop}>
        {mode === "listening" ? texts.stopDictating : texts.stopReading}
      </button>
    </div>
  );
}
