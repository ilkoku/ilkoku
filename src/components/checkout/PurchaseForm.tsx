"use client";

import { startTransition, useActionState, type SubmitEvent } from "react";

import night from "@/components/account/night.module.css";
import { ContractText } from "@/components/contracts/ContractText";
import { BusyButton } from "@/components/ui/BusyButton";
import { checkoutPage } from "@/content/checkout";
import type { PaymentMethod } from "@/generated/prisma/enums";
import { purchaseAction } from "@/server/commerce/reader-actions";

import styles from "./checkout.module.css";

type PurchaseFormProps = {
  work: { slug: string; title: string };
  /** Kuruş olarak ödenecek toplam ve ekrandaki yazısı. */
  total: number;
  totalLabel: string;
  coupon: string;
  terms: { title: string; body: string; version: string; hash: string } | null;
  channels: { method: PaymentMethod; isReady: boolean }[];
  isOpen: boolean;
};

const { form: texts } = checkoutPage;

export function PurchaseForm({ work, total, totalLabel, coupon, terms, channels, isOpen }: PurchaseFormProps) {
  const [state, send, isPending] = useActionState(purchaseAction, null);
  const isZero = total === 0;
  const firstReady = channels.find(({ isReady }) => isReady)?.method;

  // Form kendiliğinden gönderilseydi hata olunca seçimler silinirdi.
  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;
    const fields = new FormData(event.currentTarget);
    startTransition(() => send(fields));
  };

  return (
    <form className={styles.form} action={send} onSubmit={onSubmit}>
      <input type="hidden" name="slug" value={work.slug} />
      <input type="hidden" name="coupon" value={coupon} />
      <input type="hidden" name="total" value={total} />
      <input type="hidden" name="terms" value={terms?.hash ?? ""} />

      <fieldset className={styles.methods}>
        <legend>{texts.options}</legend>
        {channels.map(({ method, isReady }) => (
          <label key={method}>
            <input
              type="radio"
              name="method"
              value={method}
              defaultChecked={!isZero && method === firstReady}
              disabled={isZero || !isReady || !isOpen}
            />
            <strong>{texts.methods[method]}</strong>
            <small>{method === "test" ? texts.testNote : isReady ? texts.ready : texts.notReady}</small>
          </label>
        ))}
        <label>
          <input type="radio" name="method" value="" checked={isZero} disabled={!isZero} readOnly />
          <strong>{texts.zero.title}</strong>
          <small>{isZero ? texts.zero.on : texts.zero.off}</small>
        </label>
      </fieldset>

      {terms ? (
        <article className={styles.terms} aria-label={terms.title}>
          <header>
            <strong>{terms.title}</strong>
            <span>{texts.version(terms.version)}</span>
          </header>
          <div tabIndex={0}>
            <ContractText text={terms.body} />
          </div>
        </article>
      ) : null}

      {isOpen && terms ? (
        <label className={styles.consent}>
          <input type="checkbox" name="consent" value="accepted" required />
          <span>
            {texts.purchase(work.title, totalLabel)} {texts.consent(terms.title, terms.version)}
          </span>
        </label>
      ) : null}
      {state?.status === "error" && !isPending ? (
        <p className={styles.invalid} role="alert">
          {state.message}
        </p>
      ) : null}
      <BusyButton type="submit" className={night.button} disabled={!isOpen} isBusy={isPending}>
        {isOpen ? (isZero ? texts.submit.zero : texts.submit.priced(totalLabel)) : texts.closed}
      </BusyButton>
    </form>
  );
}
