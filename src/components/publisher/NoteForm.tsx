"use client";

import { AccountForm } from "@/components/account/AccountForm";
import { TextArea } from "@/components/account/Field";
import { submissionPage } from "@/content/publisher";
import { addNoteAction } from "@/server/publisher/actions";

export function NoteForm({ submissionId }: { submissionId: string }) {
  const { label, placeholder, submit } = submissionPage.note;
  return (
    <AccountForm action={addNoteAction.bind(null, submissionId)} submit={submit} resetOnSuccess>
      <TextArea label={label} name="note" placeholder={placeholder} minLength={3} maxLength={3000} required />
    </AccountForm>
  );
}
