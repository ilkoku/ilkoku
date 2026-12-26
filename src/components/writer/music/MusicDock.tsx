"use client";

import { useState } from "react";

import { writingDesk } from "@/content/writer";
import { musicServices, type Player } from "@/lib/writer/music";

import { MusicFrame } from "./MusicFrame";
import styles from "./music.module.css";

const texts = writingDesk.music;

type MusicDockProps = { player: Player; onClose: () => void };

/** Kâğıdın yanındaki müzik kutusu. Atmosfer paneli kapanınca da araçlar gizlenince de çalmayı sürdürür. */
export function MusicDock({ player, onClose }: MusicDockProps) {
  // Giriş yaptıktan sonra oynatıcının hesabı görmesi için yeniden yüklenmesi gerekir.
  const [visit, setVisit] = useState(0);
  const { label, home } = musicServices[player.service];

  return (
    <section className={styles.dock} data-service={player.service} data-stays={player.staysVisible} aria-label={texts.title}>
      <MusicFrame key={visit} src={player.src} height={player.height} title={`${label} oynatıcısı`} />
      <details className={styles.help}>
        <summary>{texts.short}</summary>
        <p>{texts.signIn(label)}</p>
        <a href={home} target="_blank" rel="noopener">
          {texts.open(label)}
        </a>
        <button type="button" onClick={() => setVisit(visit + 1)}>
          {texts.reload}
        </button>
      </details>
      <button type="button" onClick={onClose}>
        {texts.close}
      </button>
    </section>
  );
}
