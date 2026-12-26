"use client";

import { useRef, type ReactNode } from "react";

import desk from "@/components/writer/desk.module.css";
import { sharing } from "@/content/publisher";

import styles from "./publisher.module.css";

type DialogProps = { label: string; title: string; children: ReactNode };

/** Satırdaki düğmeyle açılan, içinde form bulunan pencere. */
export function Dialog({ label, title, children }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        className={styles.interest}
        aria-label={title}
        onClick={() => dialog.current?.showModal()}
      >
        {label}
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-label={title}>
        <div>
          <header>
            <h2>{title}</h2>
            <button type="button" className={desk.quiet} onClick={() => dialog.current?.close()}>
              {sharing.close}
            </button>
          </header>
          {children}
        </div>
      </dialog>
    </>
  );
}
