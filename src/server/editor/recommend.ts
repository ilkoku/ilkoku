import "server-only";

import { editorMessages } from "@/content/editor";
import type { User } from "@/generated/prisma/client";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";
import { invitationLetter, recommendationLetter, type Envelope } from "@/server/mail/editor-letters";
import { appUrl } from "@/server/mail/letter";
import { authorName, visibleWork } from "@/server/reader/visible";

import { activeEditor } from "./access";
import { emailField } from "./input";
import { mailTo, notify } from "./record";
import { createInvitation } from "./second-editor";

const recipientSelect = { id: true, email: true, emailVerified: true, fullName: true } as const;

/** E-posta tek kişiyi gösterir; ad birden çok editöre uyuyorsa öneri yanlış kişiye gitmesin diye durulur. */
async function findRecipient(recipient: string) {
  const byEmail = await db().user.findFirst({
    where: { ...activeEditor, email: recipient.toLowerCase() },
    select: recipientSelect,
  });
  if (byEmail || recipient.includes("@")) return byEmail;

  const named = await db().user.findMany({
    where: { ...activeEditor, OR: [{ fullName: recipient }, { displayName: recipient }] },
    take: 2,
    select: recipientSelect,
  });
  if (named.length > 1) throw new AccountError(editorMessages.recipientAmbiguous);
  return named.at(0) ?? null;
}

type Recommended = {
  envelopes: Envelope[];
  /** Üye olmayan editöre açılan kayıt bağlantısı. */
  invitationUrl: string | null;
};

/** Eseri bir editöre önerir; kayıtlı editör değilse e-postasına davet hazırlar. */
export async function recommendWork(sender: User, workId: string, recipient: string): Promise<Recommended> {
  const work = await db().work.findFirst({
    where: { AND: [visibleWork(true), { id: workId }] },
    select: { title: true },
  });
  if (!work) throw new AccountError(editorMessages.workUnavailable);

  const editor = await findRecipient(recipient);
  const senderName = authorName(sender);
  if (editor) {
    if (editor.id === sender.id) throw new AccountError(editorMessages.selfRecommendation);
    await db().$transaction(async (transaction) => {
      const recommendation = { workId, senderEditorId: sender.id, recipientEditorId: editor.id };
      const { count } = await transaction.editorRecommendation.createMany({
        data: [recommendation],
        skipDuplicates: true,
      });
      if (count === 0) throw new AccountError(editorMessages.alreadyRecommended);
      await notify(transaction, editor.id, workId, {
        type: "editor_recommendation",
        title: "Bir editör size eser önerdi",
        message: `${senderName}, ${work.title} adlı eseri size önerdi.`,
      });
    });
    return { envelopes: mailTo(editor, recommendationLetter(senderName, work.title)), invitationUrl: null };
  }

  const { data: email } = emailField(editorMessages.recipientUnknown).safeParse(recipient);
  if (!email) throw new AccountError(editorMessages.recipientUnknown);
  if (await db().user.count({ where: { email } })) throw new AccountError(editorMessages.recipientNotEditor);
  const isInvited = await db().editorInvite.count({
    where: { workId, invitedEmail: email, OR: [{ usedAt: { not: null } }, { expiresAt: { gt: new Date() } }] },
  });
  if (isInvited) {
    throw new AccountError(editorMessages.alreadyInvited);
  }

  const token = await db().$transaction((transaction) => createInvitation(transaction, workId, sender.id, email));
  const invitationUrl = `${appUrl}/kayit?davet=${token}`;
  return {
    envelopes: [{ to: { email, fullName: null }, letter: invitationLetter(senderName, work.title, invitationUrl) }],
    invitationUrl,
  };
}
