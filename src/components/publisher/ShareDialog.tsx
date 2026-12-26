"use client";

import { AccountForm } from "@/components/account/AccountForm";
import { Field, TextArea } from "@/components/account/Field";
import { roleLabels, sharing } from "@/content/publisher";
import type { ShareEntity, ShareRecipient } from "@/lib/publisher/types";
import { shareByEmailAction, shareWithTeamAction } from "@/server/publisher/actions";

import { Dialog } from "./Dialog";
import styles from "./publisher.module.css";

export type ShareOptions = {
  /** Ekip içi paylaşım yetkisi yoksa boş. */
  recipients: ShareRecipient[] | null;
  canEmail: boolean;
};

type ShareDialogProps = ShareOptions & {
  kind: ShareEntity;
  id: string;
  name: string;
  /** 18+ eser dışarıya paylaşılamaz. */
  isAdult?: boolean;
};

const NoteField = ({ placeholder }: { placeholder: string }) => (
  <TextArea label={sharing.note} name="note" placeholder={placeholder} minLength={3} maxLength={1000} required />
);

export function ShareDialog({ kind, id, name, recipients, canEmail, isAdult = false }: ShareDialogProps) {
  const { team, email, errors } = sharing;

  return (
    <Dialog label={sharing.open} title={sharing.title(name)}>
      {recipients ? (
        <section>
          <h3>{team.title}</h3>
          <p className={styles.hint}>{recipients.length > 0 ? team.text : team.empty}</p>
          {recipients.length > 0 ? (
            <AccountForm action={shareWithTeamAction.bind(null, kind, id)} submit={team.submit} resetOnSuccess>
              <fieldset className={styles.recipients}>
                <legend>{team.legend}</legend>
                {recipients.map((recipient) => (
                  <label key={recipient.id} className={styles.option}>
                    <input type="checkbox" name="recipient" value={recipient.id} />
                    <span>
                      {recipient.name} <small>· {roleLabels[recipient.role]}</small>
                    </span>
                  </label>
                ))}
              </fieldset>
              <NoteField placeholder={team.placeholder} />
            </AccountForm>
          ) : null}
        </section>
      ) : null}
      {canEmail ? (
        <section>
          <h3>{email.title}</h3>
          <p className={styles.hint}>{isAdult ? errors.adult : email.text}</p>
          {isAdult ? null : (
            <AccountForm action={shareByEmailAction.bind(null, kind, id)} submit={email.submit} resetOnSuccess>
              <Field label={email.label} name="email" type="email" placeholder={email.placeholder} maxLength={320} required />
              <NoteField placeholder={email.notePlaceholder} />
            </AccountForm>
          )}
        </section>
      ) : null}
    </Dialog>
  );
}
