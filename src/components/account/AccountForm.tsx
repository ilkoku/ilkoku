"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";

import { BusyButton } from "@/components/ui/BusyButton";
import { FormResultProvider, useShownResult } from "@/components/ui/form-result";
import type { FormState } from "@/server/account/actions";

import { Field } from "./Field";
import styles from "./form.module.css";

type AccountFormProps = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  /** İşlem bitince alanlar boşalsın mı? */
  resetOnSuccess?: boolean;
  children?: ReactNode;
};

/** Hesap formlarının ortak gövdesi: alanlar, gönder düğmesi ve sonucun yazıldığı satır. */
export function AccountForm({ action, submit, resetOnSuccess = false, children }: AccountFormProps) {
  const [state, send, isPending] = useActionState(action, null);
  const form = useRef<HTMLFormElement>(null);
  const notice = useShownResult(form, state);
  const result = isPending ? null : state;

  useEffect(() => {
    if (resetOnSuccess && state?.status === "success") form.current?.reset();
  }, [resetOnSuccess, state]);

  // Form kendiliğinden gönderilseydi hata olunca yazılanlar silinirdi.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    const fields = new FormData(event.currentTarget);
    startTransition(() => send(fields));
  };

  return (
    <form ref={form} className={styles.form} action={send} onSubmit={onSubmit}>
      <FormResultProvider value={result}>{children}</FormResultProvider>
      <BusyButton type="submit" className={styles.submit} isBusy={isPending}>
        {isPending ? "Bekle…" : submit}
      </BusyButton>
      {result ? (
        // Hata bir alanın altında yazıyorsa bu satır gizlenir; alan iletiyi göstermiyorsa burada okunur.
        <p
          ref={notice}
          className={styles.notice}
          data-status={result.status}
          data-field={result.field}
          role={result.status === "error" ? "alert" : "status"}
        >
          {result.message}
        </p>
      ) : null}
      {result?.link ? <Field label={result.link.label} value={result.link.url} readOnly /> : null}
    </form>
  );
}
