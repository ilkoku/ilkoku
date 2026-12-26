"use client";

import { useRef, useState, type FormEvent } from "react";

import night from "@/components/account/night.module.css";
import { Field } from "@/components/account/Field";
import desk from "@/components/writer/desk.module.css";
import { secondEditorForm as page } from "@/content/editor";
import type { EditorOption, SecondEditorChoice } from "@/lib/editor/types";
import type { Outcome } from "@/lib/writer/types";
import { useOutcome } from "@/lib/writer/use-outcome";

import styles from "./review-form.module.css";

type SecondEditorDialogProps = {
  label: string;
  title: string;
  editors: EditorOption[];
  /** Gönderimle birlikte olacakları anlatan ek satır. */
  note?: string;
  onChoose: (choice: SecondEditorChoice) => Promise<Outcome<unknown>>;
};

const modes = Object.keys(page.modes) as SecondEditorChoice["mode"][];

/** İkinci editörün nasıl bulunacağını sorar: genel havuz, belirli bir editör ya da dış davet. */
export function SecondEditorDialog({ label, title, editors, note, onChoose }: SecondEditorDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<SecondEditorChoice["mode"]>("pool");
  const [editorId, setEditorId] = useState("");
  const [email, setEmail] = useState("");
  const { isPending, error, run } = useOutcome();

  const choices = { pool: { mode: "pool" }, specific: { mode: "specific", editorId }, external: { mode: "external", email } } as const;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    run(
      () => onChoose(choices[mode]),
      () => dialog.current?.close(),
    );
  };

  return (
    <>
      <button type="button" className={desk.outline} onClick={() => dialog.current?.showModal()}>
        {label}
      </button>
      <dialog ref={dialog} className={desk.dialog} aria-label={page.title}>
        <p className={night.eyebrow}>{page.eyebrow}</p>
        <h2 className={styles.dialogTitle}>{page.title}</h2>
        <p className={styles.hint}>{page.text(title)}</p>
        {note ? <p className={styles.hint}>{note}</p> : null}
        <form className={styles.choice} onSubmit={onSubmit}>
          <fieldset disabled={isPending}>
            <legend>{page.mode}</legend>
            {modes.map((option) => (
              <label key={option}>
                <input type="radio" name="mode" checked={option === mode} onChange={() => setMode(option)} />
                {page.modes[option]}
              </label>
            ))}
          </fieldset>
          {mode === "specific" && editors.length > 0 ? (
            <label className={styles.field}>
              <span>{page.editor}</span>
              <select value={editorId} onChange={(event) => setEditorId(event.target.value)} required>
                <option value="">{page.choose}</option>
                {editors.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {mode === "specific" && editors.length === 0 ? <p className={styles.hint}>{page.noEditor}</p> : null}
          {mode === "external" ? (
            <>
              <Field
                label={page.email}
                type="email"
                value={email}
                maxLength={320}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <p className={styles.hint}>{page.emailHint}</p>
            </>
          ) : null}
          {error ? (
            <p className={desk.error} role="alert">
              {error}
            </p>
          ) : null}
          <div>
            <button type="button" className={desk.outline} onClick={() => dialog.current?.close()}>
              {page.cancel}
            </button>
            <button
              type="submit"
              className={desk.primary}
              disabled={isPending || (mode === "specific" && editors.length === 0)}
            >
              {isPending ? "Bekle…" : page.submit}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
