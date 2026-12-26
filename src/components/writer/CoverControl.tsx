"use client";

import { useRef, useState } from "react";

import { worksDesk, writerMessages } from "@/content/writer";
import { largestCover } from "@/lib/writer/cover";
import { useOutcome } from "@/lib/writer/use-outcome";
import { removeCoverAction, replaceCoverAction } from "@/server/writer/work-actions";

import styles from "./desk.module.css";

type CoverControlProps = { work: { id: string; title: string; coverUrl: string | null } };

export function CoverControl({ work }: CoverControlProps) {
  const { isPending, error, setError, run } = useOutcome();
  const [done, setDone] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLButtonElement>(null);

  const upload = (file: File | undefined) => {
    setDone("");
    // Sınırı aşan dosya sunucuya hiç ulaşmaz; nedeni burada söylenir.
    if (file && file.size > largestCover) setError(writerMessages.cover.size);
    else if (file) run(() => replaceCoverAction(work.id, file), () => setDone(worksDesk.cover.saved));
    // Aynı dosya düzeltilip yeniden seçilebilsin.
    if (input.current) input.current.value = "";
  };

  const remove = () => {
    if (isPending) return;
    setDone("");
    // Düğme kapakla birlikte kalkar; klavyeyle gelen, yanındaki düğmede kalır.
    picker.current?.focus();
    run(() => removeCoverAction(work.id), () => setDone(worksDesk.cover.removed));
  };

  return (
    <div className={styles.coverControl}>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={`${work.title} kapak görseli`}
        hidden
        onChange={(event) => upload(event.target.files?.[0])}
      />
      <button
        ref={picker}
        type="button"
        className={styles.outline}
        aria-disabled={isPending}
        onClick={() => (isPending ? undefined : input.current?.click())}
      >
        {isPending ? "Bekle…" : work.coverUrl ? "Kapağı Değiştir" : "Kapak Yükle"}
      </button>
      {work.coverUrl ? (
        <button type="button" className={styles.quiet} aria-disabled={isPending} onClick={remove}>
          Kapağı Kaldır
        </button>
      ) : null}
      <small>{worksDesk.cover.hint}</small>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      <p className={styles.done} role="status">
        {done}
      </p>
    </div>
  );
}
