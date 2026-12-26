"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { resumePath } from "@/lib/writer/desk-path";
import { writerComments, writerMessages } from "@/content/writer";
import type { User } from "@/generated/prisma/client";
import type { FormState } from "@/server/account/actions";
import { attempt, check, idField, submit, text } from "@/server/form";
import { sendReplyMail, sendReviewRequestMail } from "@/server/mail/account-mails";

import { getActingWriter } from "./access";
import { archiveWork, unarchiveWork } from "./archive";
import { replyToComment } from "./comments";
import { removeCover, replaceCover } from "./covers";
import { deleteWork } from "./delete-work";
import {
  classificationSchema,
  completionField,
  genreField,
  readClassification,
  subtitleField,
  summaryField,
  titleField,
} from "./input";
import { requestReview, withdrawReview } from "./review";
import { createWork, updateDetails, updateWork } from "./works";

const readDetails = (form: FormData) => ({
  title: check(titleField, text(form, "title")),
  genre: check(genreField, text(form, "genre")),
  description: check(summaryField, text(form, "summary")),
  ...check(classificationSchema, readClassification(form)),
});

export async function createWorkAction(_: FormState, form: FormData): Promise<FormState> {
  let workId = "";
  const result = await submit("", async () => {
    const { id } = await getActingWriter();
    workId = await createWork(id, readDetails(form));
  });
  if (result?.status === "error") return result;
  redirect(resumePath(workId));
}

export async function updateWorkAction(_: FormState, form: FormData): Promise<FormState> {
  const result = await submit(writerMessages.saved, async () =>
    updateDetails(
      (await getActingWriter()).id,
      check(idField, form.get("work")),
      { ...readDetails(form), subtitle: check(subtitleField, text(form, "subtitle")) },
      check(completionField, text(form, "completion")),
    ),
  );
  refresh();
  return result;
}

/** Bütün sayfalarda gösterilen kapak ve durum değiştiği için önbellekteki her sayfa yenilenir. */
async function changeWork(run: (writerId: string, writer: User) => Promise<unknown>) {
  const result = await attempt(async () => {
    const writer = await getActingWriter();
    await run(writer.id, writer);
  });
  revalidatePath("/", "layout");
  return result;
}

export const replaceCoverAction = async (workId: string, file: File) =>
  changeWork((id) => replaceCover(id, idField.parse(workId), z.instanceof(File).parse(file)));

export const removeCoverAction = async (workId: string) => changeWork((id) => removeCover(id, idField.parse(workId)));

export const setArchivedAction = async (workId: string, isArchived: boolean) =>
  changeWork((id) => (isArchived ? archiveWork : unarchiveWork)(id, idField.parse(workId)));

export const deleteWorkAction = async (workId: string) => changeWork((id) => deleteWork(id, idField.parse(workId)));

/** Pasif eser yayından kalkmış gibi okurlara görünmez; yazar yazmayı sürdürebilir. */
export const setActiveAction = async (workId: string, isActive: boolean) =>
  changeWork((id) => updateWork(id, idField.parse(workId), { isActive: z.boolean().parse(isActive) }));

export const requestReviewAction = async (workId: string) =>
  changeWork(async (id, writer) => {
    const title = await requestReview(id, idField.parse(workId));
    if (writer.emailVerified) after(() => sendReviewRequestMail(writer, title));
  });

export const withdrawReviewAction = async (workId: string) =>
  changeWork((id) => withdrawReview(id, idField.parse(workId)));

const replyField = z.string().trim().min(3, writerComments.invalid).max(600, writerComments.invalid);

export async function replyAction(_: FormState, form: FormData): Promise<FormState> {
  const result = await submit(writerComments.reply.sent, async () => {
    const { id } = await getActingWriter();
    const reply = check(replyField, text(form, "reply"));
    const { path, link, workTitle, recipient } = await replyToComment(id, check(idField, form.get("comment")), reply);
    if (recipient) after(() => sendReplyMail(recipient, { workTitle, path: link, from: "author" }));
    revalidatePath(path);
  });
  if (result?.status === "success") refresh();
  return result;
}
