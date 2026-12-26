"use client";

import { startTransition, useActionState, type SubmitEvent } from "react";

import desk from "@/components/writer/desk.module.css";
import { BusyButton } from "@/components/ui/BusyButton";
import { contractPage } from "@/content/contracts";
import { answerContractAction } from "@/server/contracts/actions";

import styles from "./contracts.module.css";

export function AnswerForm({ contractId }: { contractId: string }) {
  const [state, send, isPending] = useActionState(answerContractAction, null);
  const texts = contractPage.response;

  // Form kendiliğinden gönderilseydi hata olunca not silinirdi.
  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget, event.nativeEvent.submitter);
    startTransition(() => send(fields));
  };

  return (
    <form className={styles.answer} action={send} onSubmit={onSubmit}>
      <input type="hidden" name="contract" value={contractId} />
      <label>
        {texts.note}
        <textarea name="note" maxLength={3000} rows={4} placeholder={texts.placeholder} />
      </label>
      <label className={styles.confirm}>
        <input type="checkbox" name="confirmed" />
        {texts.confirmation}
      </label>
      {state?.status === "error" && !isPending ? (
        <p className={styles.error} role="alert">
          {state.message}
        </p>
      ) : null}
      <div>
        <BusyButton type="submit" name="decision" value="rejected" className={styles.reject} isBusy={isPending}>
          {texts.reject}
        </BusyButton>
        <BusyButton type="submit" name="decision" value="accepted" className={desk.primary} isBusy={isPending}>
          {texts.accept}
        </BusyButton>
      </div>
      <small>{texts.disclaimer}</small>
    </form>
  );
}
