import "server-only";

import { editorMessages } from "@/content/editor";
import type { User } from "@/generated/prisma/client";
import { AccountError } from "@/server/account/error";
import { sha256 } from "@/server/account/token";
import { db, type Transaction } from "@/server/db";
import { authorLetter, invitationAcceptedLetter, type Envelope } from "@/server/mail/editor-letters";
import { authorName } from "@/server/reader/visible";

import { lockReview, mailTo, moveWork, notify } from "./record";

const invitationInclude = {
  invitedBy: { select: { displayName: true, fullName: true } },
  work: {
    select: {
      id: true,
      title: true,
      editorReviewStatus: true,
      editorReviewAssignments: { where: { stage: "second" }, take: 1 },
    },
  },
} as const;

/**
 * Davetin sayfada anlatılacak hâli. Davetle açılan editör hesabı yönetici onayı beklerken yedi gün
 * dolabilir; bu yüzden süre yalnız henüz kullanılmamış davette aranır.
 */
export async function getInvitation(token: string, user: User | null) {
  const invitation = await db().editorInvite.findUnique({
    where: { tokenHash: sha256(token) },
    include: invitationInclude,
  });
  const assignment = invitation?.work.editorReviewAssignments.at(0);
  if (!invitation || !assignment) return null;

  const { work, invitedBy, invitedEmail, expiresAt, usedAt, acceptedById } = invitation;
  const isMine = user !== null && user.email.toLowerCase() === invitedEmail;

  const stateOf = () => {
    const isAccepted = user !== null && assignment.source === "external_invite" && assignment.editorId === user.id;
    if (isAccepted) return "accepted";
    if (work.editorReviewStatus === "completed") return "finished";
    if (!usedAt && expiresAt < new Date()) return "expired";
    const isOpen =
      work.editorReviewStatus === "awaiting_second_editor" &&
      assignment.source === "external_invite" &&
      assignment.status === "waiting" &&
      assignment.invitedEmail === invitedEmail;
    if (!isOpen || (usedAt && isMine && acceptedById !== user.id)) return "unavailable";
    if (!user) return "signedOut";
    if (!isMine) return "otherAccount";
    if (user.role === "editor_pending") return "pending";
    return user.role === "editor" ? "open" : "notEditor";
  };

  return { title: work.title, inviter: authorName(invitedBy), email: invitedEmail, state: stateOf() };
}

/** Editörün e-postasına gelmiş, hâlâ kabul edebileceği ikinci editör görevleri. */
export async function getOpenInvitations({ id, email }: Pick<User, "id" | "email">, client: Transaction = db()) {
  const invitedEmail = email.toLowerCase();
  const invitations = await client.editorInvite.findMany({
    where: {
      invitedEmail,
      OR: [{ usedAt: null, expiresAt: { gt: new Date() } }, { acceptedById: id }],
      work: {
        is: {
          editorReviewStatus: "awaiting_second_editor",
          editorReviewAssignments: { some: { stage: "second", source: "external_invite", status: "waiting", invitedEmail } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, invitedBy: { select: { displayName: true, fullName: true } }, work: { select: { title: true } } },
  });
  return invitations.map(({ id, invitedBy, work }) => ({ id, inviter: authorName(invitedBy), title: work.title }));
}

/** Davet, e-postadaki anahtarla ya da editörün kendi listesindeki kimliğiyle bulunur. */
export type InvitationKey = { token: string } | { id: string };

/** Dış editör daveti kabul eder ve ikinci inceleme başlar. */
export async function acceptInvitation(editor: User, invitation: InvitationKey): Promise<Envelope[]> {
  const key = "token" in invitation ? { tokenHash: sha256(invitation.token) } : { id: invitation.id };
  const found = await db().editorInvite.findUnique({ where: key, select: { workId: true } });
  if (!found) throw new AccountError(editorMessages.invalidInvitation);

  return db().$transaction(async (transaction) => {
    const work = await lockReview(transaction, found.workId);
    const { id: workId, title, author, firstEditor, second } = work;
    const email = editor.email.toLowerCase();
    const now = new Date();
    const invitation = await transaction.editorInvite.findFirst({
      where: {
        ...key,
        invitedEmail: email,
        OR: [{ usedAt: null, expiresAt: { gt: now } }, { acceptedById: editor.id }],
      },
    });
    const isOpen =
      work.status === "awaiting_second_editor" &&
      second?.source === "external_invite" &&
      second.status === "waiting" &&
      second.invitedEmail === email;
    if (!invitation || !isOpen || author.id === editor.id || firstEditor?.id === editor.id) {
      throw new AccountError(editorMessages.invalidInvitation);
    }

    await transaction.editorInvite.update({
      where: { id: invitation.id },
      data: { usedAt: now, acceptedById: editor.id },
    });
    await transaction.editorReviewAssignment.update({
      where: { id: second.id },
      data: { editorId: editor.id, status: "in_progress", assignedAt: now, startedAt: now },
    });
    await moveWork(transaction, work, editor.id, "external_second_editor_invite_accepted", {
      editorReviewStatus: "second_in_progress",
    });
    await notify(transaction, author.id, workId, {
      type: "editor_review",
      title: "Dış ikinci editör incelemesi başladı",
      message: `${title} adlı eserin için dış ikinci editör bağımsız incelemeye başladı.`,
    });
    const authorMail = mailTo(author, authorLetter("author_second_editor_started", title));
    if (!firstEditor) return authorMail;

    await notify(transaction, firstEditor.id, workId, {
      type: "editor_review",
      title: "Dış ikinci editör görevi başladı",
      message: `${title} adlı eser için dış ikinci editör daveti kabul edildi.`,
    });
    return [...authorMail, ...mailTo(firstEditor, invitationAcceptedLetter(authorName(editor), title))];
  });
}
