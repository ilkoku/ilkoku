"use client";

import { useRef, useState } from "react";

import { BusyButton } from "@/components/ui/BusyButton";
import type { Outcome } from "@/lib/writer/types";
import { useOutcome } from "@/lib/writer/use-outcome";

import styles from "./desk.module.css";

type ActionButtonProps = {
  label: string;
  action: () => Promise<Outcome<unknown>>;
  className?: string;
  /** Verilirse işlemden önce bu soru sorulur. */
  question?: string;
  /** İşlem bitince düğmenin yanında yazan söz. Düğme işlemle birlikte kalkıyorsa sözü `onDone` söyletir. */
  done?: string;
  onDone?: () => void;
};

export function ActionButton({ label, action, className, question, done, onDone }: ActionButtonProps) {
  const { isPending, error, run } = useOutcome();
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  const start = () => {
    setNotice("");
    run(action, () => {
      setNotice(done ?? "");
      onDone?.();
    });
  };
  const press = () => {
    if (question) dialog.current?.showModal();
    else start();
  };

  return (
    <>
      <BusyButton type="button" className={className} isBusy={isPending} onClick={press}>
        {isPending ? "Bekle…" : label}
      </BusyButton>
      {question ? (
        <dialog ref={dialog} className={styles.dialog} aria-label={label}>
          <p>{question}</p>
          <form method="dialog">
            <button className={styles.outline}>Vazgeç</button>
            <button className={styles.primary} onClick={start}>
              {label}
            </button>
          </form>
        </dialog>
      ) : null}
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      {done ? (
        <p className={styles.done} role="status">
          {notice}
        </p>
      ) : null}
    </>
  );
}
