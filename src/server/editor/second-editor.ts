import "server-only";

import { editorMessages } from "@/content/editor";
import type { User } from "@/generated/prisma/client";
import type { EditorOption, SecondEditorChoice } from "@/lib/editor/types";
import { readJsonList } from "@/lib/json-list";
import { AccountError } from "@/server/account/error";
import { createToken } from "@/server/account/token";
import { db, type Transaction } from "@/server/db";
import { assignmentLetter, authorLetter, invitationLetter, type Envelope } from "@/server/mail/editor-letters";
import { appUrl } from "@/server/mail/letter";
import { authorName } from "@/server/reader/visible";

import { activeEditor } from "./access";
import { lockReview, mailTo, moveWork, notify, type LockedReview } from "./record";

const invitationLength = 7 * 24 * 60 * 60 * 1000;

/** Davet bağlantısının süresi uzar; aynı kişiye önceden giden bağlantı geçersiz olur. */
export async function createInvitation(transaction: Transaction, workId: string, invitedById: string, invitedEmail: string) {
  const { token, tokenHash } = createToken();
  const invitation = { invitedById, tokenHash, expiresAt: new Date(Date.now() + invitationLength) };
  await transaction.editorInvite.upsert({
    where: { workId_invitedEmail: { workId, invitedEmail } },
    create: { workId, invitedEmail, ...invitation },
    update: { ...invitation, usedAt: null, acceptedById: null },
  });
  return token;
}

/** İkinci editör görevini açar. Eser kilitli olmalı ve birinci rapor teslim edilmiş olmalıdır. */
export async function openSecondReview(
  transaction: Transaction,
  work: LockedReview,
  sender: User,
  choice: SecondEditorChoice,
): Promise<Envelope[]> {
  const { id: workId, title, author } = work;
  const open = async (data: {
    source: "pool" | "specific_editor" | "external_invite";
    status: "waiting" | "assigned";
    editorId?: string;
    invitedEmail?: string;
  }) => {
    const assignment = {
      editorId: null,
      invitedEmail: null,
      startedAt: null,
      completedAt: null,
      ...data,
      assignedAt: data.editorId ? new Date() : null,
    };
    await transaction.editorReviewAssignment.upsert({
      where: { workId_stage: { workId, stage: "second" } },
      create: { workId, stage: "second", ...assignment },
      update: assignment,
    });
  };

  if (choice.mode === "pool") {
    await open({ source: "pool", status: "waiting" });
    await moveWork(transaction, work, sender.id, "editor_second_review_opened_pool", {
      editorReviewStatus: "awaiting_second_editor",
    });
    return [];
  }

  if (choice.mode === "specific") {
    const editor = await transaction.user.findFirst({
      where: { ...activeEditor, id: choice.editorId, NOT: { id: { in: [author.id, sender.id] } } },
      select: { id: true, email: true, emailVerified: true, fullName: true },
    });
    if (!editor) throw new AccountError(editorMessages.editorUnavailable);

    await open({ source: "specific_editor", status: "assigned", editorId: editor.id });
    await moveWork(transaction, work, sender.id, "editor_second_review_assigned_specific", {
      editorReviewStatus: "second_in_progress",
    });
    await notify(transaction, editor.id, workId, {
      type: "editor_recommendation",
      title: "İkinci editör görevi",
      message: `${title} eseri ikinci editör incelemesi için size atandı.`,
    });
    await notify(transaction, author.id, workId, {
      type: "editor_review",
      title: "İkinci editör atandı",
      message: `${title} adlı eserin ikinci editör incelemesi için bir platform editörüne atandı.`,
    });
    return [
      ...mailTo(editor, assignmentLetter(title)),
      ...mailTo(author, authorLetter("author_second_editor_assigned", title)),
    ];
  }

  const { email } = choice;
  if (email === author.email.toLowerCase() || email === sender.email.toLowerCase()) {
    throw new AccountError(editorMessages.excludedEmail);
  }
  await open({ source: "external_invite", status: "waiting", invitedEmail: email });
  await moveWork(
    transaction,
    work,
    sender.id,
    "external_second_editor_invited",
    { editorReviewStatus: "awaiting_second_editor" },
    email,
  );
  const token = await createInvitation(transaction, workId, sender.id, email);
  const url = `${appUrl}/editor-daveti/${token}`;
  return [{ to: { email, fullName: null }, letter: invitationLetter(sender.fullName, title, url, true) }];
}

/** Görevi henüz kimse almadıysa birinci editör başka bir yol seçebilir. */
export const changeSecondEditor = (editor: User, workId: string, choice: SecondEditorChoice) =>
  db().$transaction(async (transaction) => {
    const work = await lockReview(transaction, workId);
    const isOpen = work.status === "awaiting_second_editor" && !work.second?.editorId;
    if (!isOpen || work.firstEditor?.id !== editor.id) throw new AccountError(editorMessages.secondUnavailable);
    return openSecondReview(transaction, work, editor, choice);
  });

/** Eserin ikinci editörü olabilecek platform editörleri. */
export async function getSecondEditors(editorId: string, workId: string): Promise<EditorOption[]> {
  const editors = await db().user.findMany({
    where: { ...activeEditor, NOT: { id: editorId }, works: { none: { id: workId } } },
    orderBy: { fullName: "asc" },
    select: { id: true, displayName: true, fullName: true, profile: { select: { writingGenres: true } } },
  });
  return editors.map(({ id, profile, ...editor }) => {
    const genres = readJsonList(profile?.writingGenres);
    return { id, name: [authorName(editor), genres.join(", ")].filter(Boolean).join(" · ") };
  });
}
