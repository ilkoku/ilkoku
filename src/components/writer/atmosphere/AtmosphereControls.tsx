"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { Switch } from "@/components/ui/Switch";
import { writingDesk } from "@/content/writer";
import type { Background } from "@/lib/writer/atmosphere/background";
import type { Mood } from "@/lib/writer/atmosphere/moods";
import { levels, type AtmospherePreferences, type Level } from "@/lib/writer/atmosphere/preferences";

import { MusicForm } from "../music/MusicForm";
import styles from "./atmosphere.module.css";

const texts = writingDesk.atmosphere;

type AtmosphereControlsProps = {
  /** Eserin türü ve o türün Yazarlık Okulu'ndaki rehberi. */
  genre: string | null;
  guideHref: string | null;
  mood: Mood;
  preferences: AtmospherePreferences;
  onPreferences: (preferences: AtmospherePreferences) => void;
  background: Background | null;
  /** Görsel kullanılamazsa nedenini döndürür; `null` türün sahnesine döner. */
  onBackground: (file: File | null) => Promise<string>;
  isMusicOpen: boolean;
  onMusic: (isOpen: boolean) => void;
};

/** Yazı ekranının havası: sahne ya da yazarın görseli, daktilo, müzik ve takılınca sorulacak sorular. */
export function AtmosphereControls(props: AtmosphereControlsProps) {
  const { genre, guideHref, mood, preferences, onPreferences, background, onBackground, isMusicOpen, onMusic } = props;
  const [question, setQuestion] = useState(0);
  const [problem, setProblem] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const change = (part: Partial<AtmospherePreferences>) => onPreferences({ ...preferences, ...part });

  return (
    <div className={styles.controls}>
      <h2>{genre ?? texts.noGenre}</h2>
      <div role="group" aria-label={texts.level} className={styles.levels}>
        {Object.entries(levels).map(([level, label]) => (
          <button
            key={level}
            type="button"
            aria-pressed={preferences.level === level}
            onClick={() => change({ level: level as Level })}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.background}>
        <button type="button" onClick={() => picker.current?.click()}>
          {background ? texts.change : texts.choose}
        </button>
        {background ? (
          <button type="button" onClick={async () => setProblem(await onBackground(null))}>
            {texts.useMood}
          </button>
        ) : null}
        <input
          ref={picker}
          type="file"
          accept="image/*"
          hidden
          aria-label={texts.background}
          onChange={async (event) => {
            const [file] = event.target.files ?? [];
            event.target.value = "";
            if (file) setProblem(await onBackground(file));
          }}
        />
        <p role={problem ? "alert" : undefined}>{problem || texts.private}</p>
      </div>

      <div className={styles.switches}>
        <Switch
          label={texts.typewriter}
          isOn={preferences.hasTypewriter}
          onChange={(hasTypewriter) => change({ hasTypewriter })}
        />
        <Switch
          label={texts.keySound}
          isOn={preferences.hasKeySound}
          isDisabled={!preferences.hasTypewriter}
          onChange={(hasKeySound) => change({ hasKeySound })}
        />
        <Switch label={texts.motion} isOn={preferences.hasMotion} onChange={(hasMotion) => change({ hasMotion })} />
        <Switch
          label={texts.answers}
          hint={texts.answersHint}
          isOn={preferences.hasAnswers}
          isDisabled={!preferences.hasMotion}
          onChange={(hasAnswers) => change({ hasAnswers })}
        />
      </div>

      <MusicForm
        link={preferences.music}
        isOpen={isMusicOpen}
        onPlay={(music) => {
          change({ music });
          onMusic(true);
        }}
        onClose={() => onMusic(false)}
      />

      {mood.questions.length > 0 ? (
        <div className={styles.question}>
          <h3>{texts.stuck}</h3>
          <p aria-live="polite">{mood.questions[question % mood.questions.length]}</p>
          <button type="button" onClick={() => setQuestion(question + 1)}>
            {texts.another}
          </button>
        </div>
      ) : null}
      {guideHref ? (
        <Link href={guideHref} target="_blank">
          {texts.guide(genre ?? "")}
        </Link>
      ) : null}
    </div>
  );
}
