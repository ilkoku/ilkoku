"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import { BusyButton } from "@/components/ui/BusyButton";
import { useShownResult } from "@/components/ui/form-result";
import { announce } from "@/lib/announcement";
import type { FormState } from "@/server/account/actions";

import styles from "./admin.module.css";

type InlineFormProps = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  /** Aynı düğme bir listede yineleniyorsa ekran okuyucuya söylenecek kayıt adı. */
  subject?: string;
  tone?: "primary" | "danger";
  /** İşlem bitince alanlar boşalsın mı? */
  resetOnSuccess?: boolean;
  isDisabled?: boolean;
  /** Göndermeden önce sorulan soru; seçilene göre değişiyorsa işlevle verilir, boş dönerse sorulmaz. */
  question?: string | ((fields: FormData) => string | null);
  /** Seçilen dosyanın en büyük boyutu; aşılırsa dosya yola çıkmadan söylenir. */
  fileLimit?: { bytes: number; message: string };
  /** İkinci düğme; basılınca forma `intent` alanı olarak bu değer eklenir. */
  second?: { value: string; label: string };
  children?: ReactNode;
};

/** Yönetim formlarının gövdesi; hatayı düğmenin altında, sonucu ekranın altındaki bildirimde yazar. */
export function InlineForm(props: InlineFormProps) {
  const { action, submit, subject, tone, resetOnSuccess = false, isDisabled = false, question, fileLimit, second, children } = props;
  const [state, send, isPending] = useActionState(async (previous: FormState, fields: FormData) => {
    const isTooBig = [...fields.values()].some((value) => value instanceof File && value.size > (fileLimit?.bytes ?? Infinity));
    if (fileLimit && isTooBig) return { status: "error" as const, message: fileLimit.message };
    const result = await action(previous, fields);
    if (result?.status === "success") announce(result.message);
    return result;
  }, null);
  const form = useRef<HTMLFormElement>(null);
  const notice = useShownResult(form, state);
  const dialog = useRef<HTMLDialogElement>(null);
  const [asked, setAsked] = useState<{ text: string; fields: FormData } | null>(null);

  useEffect(() => {
    if (resetOnSuccess && state?.status === "success") form.current?.reset();
  }, [resetOnSuccess, state]);

  // Form kendiliğinden gönderilseydi hata olunca seçilenler sıfırlanırdı.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    const fields = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    const text = typeof question === "function" ? question(fields) : question;
    if (!text) {
      startTransition(() => send(fields));
      return;
    }
    setAsked({ text, fields });
    dialog.current?.showModal();
  };
  const confirm = () => {
    dialog.current?.close();
    if (asked) startTransition(() => send(asked.fields));
  };

  return (
    <form ref={form} className={styles.inline} action={send} onSubmit={onSubmit}>
      {children}
      <BusyButton
        type="submit"
        className={`${styles.button} ${tone ? styles[tone] : ""}`}
        aria-label={subject ? `${subject}: ${submit}` : undefined}
        isBusy={isPending}
        disabled={isDisabled}
      >
        {isPending ? "Bekle…" : submit}
      </BusyButton>
      {second ? (
        <BusyButton
          type="submit"
          name="intent"
          value={second.value}
          className={`${styles.button} ${styles.primary}`}
          isBusy={isPending}
          disabled={isDisabled}
        >
          {second.label}
        </BusyButton>
      ) : null}
      {question ? (
        <dialog ref={dialog} className={styles.ask} aria-label={submit}>
          <p>{asked?.text}</p>
          <div className={styles.row}>
            <button type="button" className={styles.button} onClick={() => dialog.current?.close()}>
              Vazgeç
            </button>
            <button type="button" className={`${styles.button} ${styles[tone ?? "primary"]}`} onClick={confirm}>
              {submit}
            </button>
          </div>
        </dialog>
      ) : null}
      {state?.status === "error" && !isPending ? (
        <p ref={notice} className={styles.result} data-status="error" role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
