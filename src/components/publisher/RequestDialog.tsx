"use client";

import { AccountForm } from "@/components/account/AccountForm";
import { TextArea } from "@/components/account/Field";
import { requestsPage } from "@/content/publisher";
import type { PublisherWork } from "@/lib/publisher/types";
import { createRequestAction } from "@/server/publisher/actions";

import { Dialog } from "./Dialog";
import styles from "./publisher.module.css";

/** Tamamlanmış eser için editör incelemesi ister; istenemiyorsa nedenini yazar. */
export function RequestDialog({ id, title, isFinished, hasOpenRequest }: PublisherWork) {
  const { form } = requestsPage;
  if (hasOpenRequest) return <span className={styles.note}>{form.active}</span>;
  if (!isFinished) return <span className={styles.note}>{form.unfinished}</span>;

  return (
    <Dialog label={form.title} title={`${form.title}: ${title}`}>
      <p className={styles.hint}>{form.text}</p>
      <AccountForm action={createRequestAction.bind(null, id)} submit={form.submit}>
        <TextArea label={form.label} name="note" placeholder={form.placeholder} minLength={10} maxLength={1000} required />
      </AccountForm>
    </Dialog>
  );
}
