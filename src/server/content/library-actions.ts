"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { mediaMessages as messages } from "@/content/cms/pages";
import { textMessages } from "@/content/cms/texts";
import type { FormState } from "@/server/account/actions";
import { AccountError } from "@/server/account/error";
import { check, idField, requireConfirmation, submit, text } from "@/server/form";

import { getActingContentRights, requirePublisher } from "./access";
import { addImage, describeImage, removeImage } from "./library";

const descriptionSchema = z.object({
  title: z.string().trim().min(1, messages.title).max(180, messages.title),
  altText: z.string().trim().min(1, messages.alt).max(300, messages.alt),
});

export async function uploadImageAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(messages.uploaded, async () => {
    const { user } = await getActingContentRights();
    const file = form.get("file");
    if (!(file instanceof File)) throw new AccountError(messages.file);
    await addImage({ file, ...check(descriptionSchema, Object.fromEntries(form)), userId: user.id });
    refresh();
  });
}

export async function describeImageAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(messages.saved, async () => {
    const { user } = await getActingContentRights();
    const { title, altText } = check(descriptionSchema, Object.fromEntries(form));
    await describeImage(check(idField, text(form, "image")), title, altText, user.id);
    refresh();
  });
}

export async function removeImageAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(messages.removed, async () => {
    await requirePublisher();
    requireConfirmation(form, textMessages.confirm);
    await removeImage(check(idField, text(form, "image")));
    refresh();
  });
}
