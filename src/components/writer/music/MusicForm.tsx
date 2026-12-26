"use client";

import { useState, type FormEvent } from "react";

import { writingDesk } from "@/content/writer";
import { readPlayer } from "@/lib/writer/music";

import styles from "./music.module.css";

const texts = writingDesk.music;

type MusicFormProps = { link: string; isOpen: boolean; onPlay: (link: string) => void; onClose: () => void };

/** Yazar kendi çalma listesinin bağlantısını yapıştırır; son bağlantısı hatırlanır, kendiliğinden çalmaz. */
export function MusicForm({ link, isOpen, onPlay, onClose }: MusicFormProps) {
  const [text, setText] = useState(link);
  const [hasError, setHasError] = useState(false);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const isKnown = readPlayer(text) !== null;
    setHasError(!isKnown);
    if (isKnown) onPlay(text.trim());
  };

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <h3>{texts.title}</h3>
      <p>{texts.note}</p>
      <label>
        {texts.link}
        <input
          type="url"
          value={text}
          placeholder={texts.placeholder}
          aria-invalid={hasError}
          onChange={(event) => {
            setText(event.target.value);
            setHasError(false);
          }}
        />
      </label>
      {hasError ? <p role="alert">{texts.unknown}</p> : null}
      <div>
        <button type="submit">{texts.play}</button>
        {isOpen ? (
          <button type="button" onClick={onClose}>
            {texts.close}
          </button>
        ) : null}
      </div>
    </form>
  );
}
