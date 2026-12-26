import "server-only";

import { editorMessages } from "@/content/editor";
import type { Prisma } from "@/generated/prisma/client";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import type { Transaction } from "@/server/db";
import type { Envelope } from "@/server/mail/editor-letters";
import type { Letter } from "@/server/mail/letter";

const personSelect = { id: true, email: true, emailVerified: true, fullName: true } as const;
export type Person = Prisma.UserGetPayload<{ select: typeof personSelect }>;

/** Eseri işlem bitene kadar kilitler; aynı görevi iki editör birden alamaz. */
export async function lockReview(transaction: Transaction, workId: string) {
  await transaction.$queryRaw`SELECT id FROM Work WHERE id = ${workId} FOR UPDATE`;
  const work = await transaction.work.findUnique({
    where: { id: workId },
    select: {
      id: true,
      title: true,
      contentRating: true,
      author: { select: personSelect },
      assignedEditor: { select: personSelect },
      editorReviewStatus: true,
      editorReviewAssignments: true,
    },
  });
  if (!work) throw new AccountError(editorMessages.workUnavailable);

  const { id, title, contentRating: rating, author, assignedEditor: firstEditor, editorReviewStatus: status } = work;
  const assignmentOf = (stage: "first" | "second") =>
    work.editorReviewAssignments.find((assignment) => assignment.stage === stage);
  return { id, title, rating, author, firstEditor, status, first: assignmentOf("first"), second: assignmentOf("second") };
}

export type LockedReview = Awaited<ReturnType<typeof lockReview>>;

type Notice = { type: "editor_review" | "editor_recommendation"; title: string; message: string };

export const notify = (transaction: Transaction, userId: string, workId: string, notice: Notice) =>
  transaction.notification.create({
    data: { ...notice, userId, relatedEntityType: "work", relatedEntityId: workId },
  });

/** Eserin durumunu değiştirir ve değişikliği denetim kaydına yazar. */
export async function moveWork(
  transaction: Transaction,
  { id, status }: LockedReview,
  editorId: string,
  source: string,
  data: Prisma.WorkUncheckedUpdateInput & Pick<Prisma.WorkGetPayload<object>, "editorReviewStatus">,
  recipient?: string,
) {
  await transaction.work.update({ where: { id }, data });
  await audit(transaction, {
    action: "work_status_changed",
    userId: editorId,
    entity: { type: "Work", id },
    details: { oldStatus: status, newStatus: data.editorReviewStatus, source, recipient },
  });
}

/** E-posta yalnız adresini doğrulamış üyeye gider. */
export const mailTo = (person: Person | null, letter: Letter): Envelope[] =>
  person?.emailVerified ? [{ to: person, letter }] : [];
