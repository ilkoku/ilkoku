"use client";

import { useEffect, useState } from "react";

import { Switch } from "@/components/ui/Switch";
import { accessibility as texts } from "@/content/accessibility";
import { findDictation, type DictationPlace } from "@/lib/accessibility/dictation";
import { defaultAccessibility, type AccessibilityOption, type AccessibilityPreferences } from "@/lib/accessibility/preferences";

import styles from "./controls.module.css";
import type { Speech } from "./use-speech";

type AccessibilityControlsProps = {
  preferences: AccessibilityPreferences;
  onPreferences: (preferences: AccessibilityPreferences) => void;
  speech: Speech;
};

function SpeechControls({ speech }: { speech: Speech }) {
  const { voice, mode, problem, read, listen, stop } = speech;
  const [place, setPlace] = useState<DictationPlace | null>(null);
  useEffect(() => {
    let isGone = false;
    void findDictation().then((found) => {
      if (!isGone) setPlace(found);
    });
    return () => {
      isGone = true;
    };
  }, []);
  const words = texts.speech;

  return (
    <section>
      <h2>{words.title}</h2>
      {voice ? (
        <>
          <button type="button" onClick={mode === "reading" ? stop : read}>
            {mode === "reading" ? words.stopReading : words.read}
          </button>
          <p>
            {words.readNote} {voice.localService ? null : words.remoteVoice}
          </p>
        </>
      ) : (
        <p>{words.noVoice}</p>
      )}
      {place === "none" ? <p>{words.noDictation}</p> : null}
      {place === "device" || place === "service" ? (
        <>
          <button type="button" onClick={mode === "listening" ? stop : () => listen(place)}>
            {mode === "listening" ? words.stopDictating : words.dictate}
          </button>
          <p>{place === "device" ? words.onDevice : words.remoteDictation}</p>
          <p>{words.dictateNote}</p>
        </>
      ) : null}
      {problem ? <p role="alert">{words[problem]}</p> : null}
    </section>
  );
}

/** Erişilebilirlik ayarları; her biri ayrı açılır, değişiklik hemen görünür. */
export function AccessibilityControls({ preferences, onPreferences, speech }: AccessibilityControlsProps) {
  const isAnyOn = Object.values(preferences).some(Boolean);
  return (
    <div className={styles.controls}>
      <SpeechControls speech={speech} />
      {texts.groups.map(({ title, options }) => (
        <section key={title}>
          <h2>{title}</h2>
          {Object.entries(options).map(([name, { label, hint }]) => (
            <Switch
              key={name}
              label={label}
              hint={hint}
              isOn={preferences[name as AccessibilityOption]}
              onChange={(isOn) => onPreferences({ ...preferences, [name]: isOn })}
            />
          ))}
        </section>
      ))}
      <p>{texts.note}</p>
      {isAnyOn ? (
        <button type="button" onClick={() => onPreferences(defaultAccessibility)}>
          {texts.reset}
        </button>
      ) : null}
    </div>
  );
}
