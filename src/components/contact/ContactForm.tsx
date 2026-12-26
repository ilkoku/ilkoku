"use client";

import { startTransition, useActionState, useEffect, useRef, type ComponentProps, type SubmitEvent } from "react";

import { BusyButton } from "@/components/ui/BusyButton";
import { FormResultProvider, useFieldError, useShownResult } from "@/components/ui/form-result";
import form from "@/components/ui/form.module.css";
import site from "@/components/ui/site.module.css";
import type { contactForm } from "@/content/contact";
import { contactLimits } from "@/lib/contact";
import { track } from "@/lib/visits";
import { sendContactMessageAction } from "@/server/site/contact-actions";

import styles from "./contact.module.css";

type FieldProps = ComponentProps<"input"> & ComponentProps<"textarea"> & { label: string; as?: "input" | "textarea" };

function Field({ label, as: Input = "input", className = "", ...input }: FieldProps) {
  const { input: state, error } = useFieldError(input.name);

  return (
    <label className={`${form.field} ${className}`}>
      <span>
        {label} {input.required ? <b>*</b> : null}
      </span>
      <Input {...input} {...state} />
      {error}
    </label>
  );
}

export function ContactForm({ texts }: { texts: typeof contactForm }) {
  const [state, send, isPending] = useActionState(sendContactMessageAction, null);
  const fields = useRef<HTMLFormElement>(null);
  const notice = useShownResult(fields, state);
  const result = isPending ? null : state;

  useEffect(() => {
    if (state?.status === "success") track("site_form_success", { form: "public_contact" });
  }, [state]);

  // Form kendiliğinden gönderilseydi hata olunca yazılanlar silinirdi.
  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    const message = new FormData(event.currentTarget);
    startTransition(() => send(message));
  };

  return (
    <div className={styles.formCard}>
      <header>
        <h2>{texts.title}</h2>
        <p>{texts.hint}</p>
      </header>

      {state?.status === "success" ? null : (
        <form ref={fields} className={styles.form} action={send} onSubmit={onSubmit}>
          <FormResultProvider value={result}>
            <Field
              label={texts.name.label}
              name="name"
              required
              maxLength={contactLimits.name}
              autoComplete="name"
              placeholder={texts.name.placeholder}
            />
            <Field
              label={texts.email.label}
              name="email"
              type="email"
              required
              maxLength={contactLimits.email}
              autoComplete="email"
              placeholder={texts.email.placeholder}
            />
            <Field
              label={texts.subject.label}
              name="subject"
              className={styles.wide}
              maxLength={contactLimits.subject}
              placeholder={texts.subject.placeholder}
            />
            <Field
              as="textarea"
              label={texts.message.label}
              name="message"
              className={styles.wide}
              required
              rows={7}
              maxLength={contactLimits.message}
              placeholder={texts.message.placeholder}
            />
          </FormResultProvider>
          <div className={styles.formFooter}>
            <p>{texts.consent}</p>
            <BusyButton className={site.primary} type="submit" isBusy={isPending}>
              {isPending ? texts.sending : texts.submit} <span aria-hidden="true">→</span>
            </BusyButton>
          </div>
        </form>
      )}

      {result && !result.field ? (
        <p
          ref={notice}
          className={styles.notice}
          data-tone={result.status}
          role={result.status === "error" ? "alert" : "status"}
        >
          {result.message}
        </p>
      ) : null}
    </div>
  );
}
