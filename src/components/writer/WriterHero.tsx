import type { ReactNode } from "react";

import night from "@/components/account/night.module.css";

import styles from "./desk.module.css";

type WriterHeroProps = {
  eyebrow: string;
  title: string;
  text?: string;
  /** Kart çerçevesi olmadan. */
  isPlain?: boolean;
  children?: ReactNode;
};

export function WriterHero({ eyebrow, title, text, isPlain = false, children }: WriterHeroProps) {
  return (
    <header className={isPlain ? styles.plainHero : styles.hero}>
      <div>
        <p className={night.eyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
        {text ? <p>{text}</p> : null}
      </div>
      {children}
    </header>
  );
}
