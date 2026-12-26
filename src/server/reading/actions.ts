"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";

import { messages } from "@/content/account";
import { readingPage } from "@/content/reader";
import { ownCommentsPath } from "@/lib/reading/paths";
import { isReportReason } from "@/lib/reading/report-reasons";
import type { FormState } from "@/server/account/actions";
import { AccountError } from "@/server/account/error";
import { refuseInView } from "@/server/account/role-view";
import { getSession, requireActor } from "@/server/account/session";
import { check, idField, submit } from "@/server/form";
import { sendNewCommentMail, sendReplyMail } from "@/server/mail/account-mails";
import { getActingReader } from "@/server/reader/acting";

import { addComment, deleteComment, editComment, replyToReader } from "./comments";
import { reportComment } from "./reports";
import { recordProgress, type ProgressReport, type SavedProgress } from "./progress";

const reportSchema = z.object({
  chapterId: z.uuid(),
  activeSeconds: z.int().min(0).max(3600),
  chapterPercent: z.int().min(0).max(100),
  position: z.int().min(0).max(100),
});

/** Oturum başka bir sekmede kapanmış olabilir; okuma ekranı bunu okura söyler. */
export async function recordProgressAction(report: ProgressReport): Promise<SavedProgress | "signedOut" | null> {
  if (!(await getSession())) return "signedOut";
  return recordProgress(await getActingReader(), reportSchema.parse(report));
}

export const reportCommentAction = async (commentId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(readingPage.comments.report.sent, async () => {
    const user = await requireActor();
    await refuseInView(user);
    const reason = form.get("reason");
    if (!isReportReason(reason)) throw new AccountError(readingPage.comments.report.invalid);
    await reportComment(user.id, check(idField, commentId), reason);
  });

const commentText = z.string().trim().min(3).max(600);
const commentSchema = z.object({ chapterId: z.uuid(), text: commentText });

/** Üyenin kendi yorumundaki işlem; bölümün yorumları ve üyenin listesi birlikte yenilenir. */
const changeOwnComment = (message: string, run: (userId: string) => Promise<string>) =>
  submit(message, async () => {
    const user = await requireActor();
    await refuseInView(user);
    revalidatePath(await run(user.id));
    revalidatePath(ownCommentsPath);
  });

export const editCommentAction = async (commentId: string, _: FormState, form: FormData): Promise<FormState> =>
  changeOwnComment(readingPage.comments.own.edited, (userId) => {
    const content = commentText.safeParse(form.get("comment"));
    if (!content.success) throw new AccountError(readingPage.comments.invalid);
    return editComment(userId, check(idField, commentId), content.data);
  });

export const deleteCommentAction = async (commentId: string): Promise<FormState> =>
  changeOwnComment(readingPage.comments.own.deleted, (userId) => deleteComment(userId, check(idField, commentId)));

export const replyToCommentAction = async (commentId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(readingPage.comments.reply.sent, async () => {
    const content = commentText.safeParse(form.get("comment"));
    if (!content.success) throw new AccountError(readingPage.comments.invalid);
    const reply = await replyToReader(await getActingReader(), check(idField, commentId), content.data);
    const { path, link, workTitle, recipient } = reply;
    if (recipient) after(() => sendReplyMail(recipient, { workTitle, path: link, from: "reader" }));
    revalidatePath(path);
    revalidatePath(ownCommentsPath);
  });

export async function addCommentAction(_: FormState, form: FormData): Promise<FormState> {
  const input = commentSchema.safeParse({ chapterId: form.get("chapter"), text: form.get("comment") });
  if (!input.success) return { status: "error", message: readingPage.comments.invalid };

  try {
    const { path, workTitle, recipient } = await addComment(await getActingReader(), input.data.chapterId, input.data.text);
    if (recipient) after(() => sendNewCommentMail(recipient, workTitle));
    revalidatePath(path);
    return { status: "success", message: readingPage.comments.sent };
  } catch (error) {
    if (error instanceof AccountError) return { status: "error", message: error.message };
    console.error("Yorum kaydedilemedi:", error);
    return { status: "error", message: messages.failed };
  }
}
