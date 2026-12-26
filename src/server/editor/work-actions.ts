"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";

import { editorMessages, recommendForm } from "@/content/editor";
import type { FormState } from "@/server/account/actions";
import { requireActorOrSignIn } from "@/server/account/session";
import { check, idField, submit, text } from "@/server/form";
import { post } from "@/server/mail/editor-letters";

import { getActingEditor } from "./access";
import { recommendWork } from "./recommend";
import { toggleFavorite } from "./works";

const recipientField = z.string().trim().min(2, editorMessages.recipientRequired).max(320);

export async function toggleFavoriteAction(form: FormData) {
  await requireActorOrSignIn();
  const { id } = await getActingEditor();
  await toggleFavorite(id, idField.parse(text(form, "work")));
  refresh();
}

export async function recommendAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(recommendForm.sent, async () => {
    const editor = await getActingEditor();
    const recipient = check(recipientField, text(form, "recipient"));
    const { envelopes, invitationUrl } = await recommendWork(editor, idField.parse(text(form, "work")), recipient);
    after(() => post(envelopes));
    if (invitationUrl) {
      return { message: recommendForm.invited, link: { label: recommendForm.link, url: invitationUrl } };
    }
  });
}
