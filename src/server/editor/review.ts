import "server-only";

import { editorMessages } from "@/content/editor";
import type { User } from "@/generated/prisma/client";
import type { ReviewReport, ReviewStage, SecondEditorChoice } from "@/lib/editor/types";
import { AccountError } from "@/server/account/error";
import { getAgeAccess } from "@/server/age/access";
import { db, type Transaction } from "@/server/db";
import { authorLetter, secondReviewLetter, type Envelope } from "@/server/mail/editor-letters";

import { lockReview, mailTo, moveWork, notify, type LockedReview } from "./record";
import { openSecondReview } from "./second-editor";
import { finishedWork } from "./works";

/** Havuzdaki görevi editöre verir; yazarı ve ikinci aşamada birinci editörü bilgilendirir. */
export async function claimReview(editor: User, workId: string, stage: ReviewStage): Promise<Envelope[]> {
  const { isAdult } = await getAgeAccess(editor);
  return db().$transaction(async (transaction) => {
    const work = await lockReview(transaction, workId);
    const { title, author, firstEditor, status, rating } = work;
    const assignment = work[stage];
    const isWaiting =
      assignment?.status === "waiting" &&
      assignment.source === "pool" &&
      status === (stage === "first" ? "requested" : "awaiting_second_editor");
    const isEligible = await transaction.work.count({ where: { AND: [finishedWork, { id: workId }] } });
    if (!isWaiting || !isEligible || author.id === editor.id || firstEditor?.id === editor.id) {
      throw new AccountError(editorMessages.claimed);
    }
    if (!isAdult && rating === "adult_18") throw new AccountError(editorMessages.adultOnly);

    const now = new Date();
    await transaction.editorReviewAssignment.update({
      where: { id: assignment.id },
      data: { editorId: editor.id, status: "in_progress", assignedAt: now, startedAt: now },
    });

    if (stage === "first") {
      await moveWork(transaction, work, editor.id, "editor_first_review_claimed", {
        editorReviewStatus: "in_progress",
        assignedEditorId: editor.id,
        assignedAt: now,
      });
      await notify(transaction, author.id, workId, {
        type: "editor_review",
        title: "Editör eserini seçti",
        message: `${title} adlı eserin profesyonel editör incelemesine alındı.`,
      });
      return mailTo(author, authorLetter("author_editor_claimed", title));
    }

    await moveWork(transaction, work, editor.id, "editor_second_review_claimed", {
      editorReviewStatus: "second_in_progress",
    });
    await notify(transaction, author.id, workId, {
      type: "editor_review",
      title: "İkinci editör incelemesi başladı",
      message: `${title} adlı eserin için ikinci editör bağımsız incelemeye başladı.`,
    });
    if (firstEditor) {
      await notify(transaction, firstEditor.id, workId, {
        type: "editor_review",
        title: "İkinci editör süreci başladı",
        message: `${title} adlı eser için ikinci editör görevi alındı.`,
      });
    }
    return [
      ...mailTo(author, authorLetter("author_second_editor_started", title)),
      ...mailTo(firstEditor, secondReviewLetter(false, title)),
    ];
  });
}

/** Editörün bu eserde süren görevi; kalmadıysa işlem durur. */
function activeAssignment({ status, first, second }: LockedReview, editorId: string) {
  if (status === "in_progress" && first?.editorId === editorId && first.status === "in_progress") return first;
  const isSecond = second?.status === "assigned" || second?.status === "in_progress";
  if (status === "second_in_progress" && second?.editorId === editorId && isSecond) return second;
  throw new AccountError(editorMessages.notYours);
}

type Assignment = ReturnType<typeof activeAssignment>;

/** Editörün görev başına tek raporu vardır: taslak, teslim edilince aynı kayıtta tamamlanır. */
async function saveReport(
  transaction: Transaction,
  { id: workId, author }: LockedReview,
  { id: assignmentId, editorId }: Assignment,
  { isImportant, ...text }: ReviewReport,
  reportStatus: "draft" | "completed",
) {
  const report = { ...text, reportStatus, priority: isImportant ? "important" : "normal" } as const;
  const { count } = await transaction.editorFeedback.updateMany({
    where: { assignmentId, reportStatus: "draft" },
    // Yazarın gördüğü tarih, raporun teslim edildiği andır.
    data: reportStatus === "completed" ? { ...report, createdAt: new Date() } : report,
  });
  if (count > 0 || !editorId) return;
  await transaction.editorFeedback.create({
    data: { ...report, workId, assignmentId, editorId, authorId: author.id, isProfessionalReview: true },
  });
}

/** Kaydedilmiş taslak, editörün ekranında açık olandan yeniyse işlem durur: öteki sekmenin yazısı ezilmesin. */
async function requireSameDraft(transaction: Transaction, assignmentId: string, seen: string | null) {
  const draft = await transaction.editorFeedback.findFirst({
    where: { assignmentId, reportStatus: "draft" },
    select: { updatedAt: true },
  });
  if ((draft?.updatedAt.toISOString() ?? null) !== seen) throw new AccountError(editorMessages.draftChanged);
}

/** Taslağı kaydeder ve kaydedildiği anı döndürür. `seen`, ekranda açık olan taslağın tarihidir. */
export const saveDraft = (editorId: string, workId: string, report: ReviewReport, seen: string | null): Promise<string> =>
  db().$transaction(async (transaction) => {
    const work = await lockReview(transaction, workId);
    const assignment = activeAssignment(work, editorId);
    await requireSameDraft(transaction, assignment.id, seen);
    await saveReport(transaction, work, assignment, report, "draft");
    if (assignment.status === "assigned") {
      await transaction.editorReviewAssignment.update({
        where: { id: assignment.id },
        data: { status: "in_progress", startedAt: new Date() },
      });
    }
    const draft = await transaction.editorFeedback.findFirstOrThrow({
      where: { assignmentId: assignment.id, reportStatus: "draft" },
      select: { updatedAt: true },
    });
    return draft.updatedAt.toISOString();
  });

/** Alınmış görevi genel havuza döndürür; editörün taslağı silinir. */
export async function returnToPool(
  transaction: Transaction,
  work: LockedReview,
  { id, stage }: Pick<Assignment, "id" | "stage">,
  actorId: string,
  source: string,
) {
  await transaction.editorFeedback.deleteMany({ where: { assignmentId: id, reportStatus: "draft" } });
  await transaction.editorReviewAssignment.update({
    where: { id },
    data: {
      source: "pool",
      status: "waiting",
      editorId: null,
      invitedEmail: null,
      assignedAt: null,
      startedAt: null,
    },
  });
  await moveWork(
    transaction,
    work,
    actorId,
    source,
    stage === "first"
      ? { editorReviewStatus: "requested", assignedEditorId: null, assignedAt: null }
      : { editorReviewStatus: "awaiting_second_editor" },
  );
}

/** Editör kendi görevini bırakır; yazar ve bekleyen birinci editör, incelemenin yeniden sırada olduğunu öğrenir. */
export const releaseReview = (editorId: string, workId: string) =>
  db().$transaction(async (transaction) => {
    const work = await lockReview(transaction, workId);
    const assignment = activeAssignment(work, editorId);
    await returnToPool(transaction, work, assignment, editorId, `editor_${assignment.stage}_review_released`);
    const { author, firstEditor, title } = work;
    for (const person of assignment.stage === "second" && firstEditor ? [author, firstEditor] : [author]) {
      await notify(transaction, person.id, workId, {
        type: "editor_review",
        title: "Eser yeniden editör bekliyor",
        message: `${title} adlı eseri inceleyen editör görevi bıraktı. Eser havuza döndü, yeni bir editör alınca haber vereceğiz.`,
      });
    }
  });

export type Completion = {
  envelopes: Envelope[];
  /** İnceleme bütünüyle bitti mi, yoksa ikinci editöre mi geçti? */
  isFinal: boolean;
};

/**
 * Raporu teslim eder. Birinci editör `next` ile eseri ikinci editöre aktarabilir; ikinci rapor
 * teslim edilene kadar iki rapor da yazara kapalı kalır.
 */
export const completeReview = (
  editor: User,
  workId: string,
  report: ReviewReport,
  seen: string | null,
  next: SecondEditorChoice | null,
): Promise<Completion> =>
  db().$transaction(async (transaction) => {
    const work = await lockReview(transaction, workId);
    const { title, author, firstEditor } = work;
    const assignment = activeAssignment(work, editor.id);
    const { id, stage, startedAt } = assignment;
    if (next && stage === "second") throw new AccountError(editorMessages.secondUnavailable);

    await requireSameDraft(transaction, id, seen);
    const now = new Date();
    await saveReport(transaction, work, assignment, report, "completed");
    await transaction.editorReviewAssignment.update({
      where: { id },
      data: { status: "completed", startedAt: startedAt ?? now, completedAt: now },
    });

    if (next) {
      await moveWork(transaction, work, editor.id, "editor_first_review_completed_for_second", {
        editorReviewStatus: "awaiting_second_editor",
      });
      const handOff = await openSecondReview(transaction, { ...work, status: "awaiting_second_editor" }, editor, next);
      return {
        envelopes: [...mailTo(author, authorLetter("author_editor_first_completed", title)), ...handOff],
        isFinal: false,
      };
    }

    await moveWork(transaction, work, editor.id, `editor_${stage}_review_completed`, {
      editorReviewStatus: "completed",
      editorReviewCompletedAt: now,
    });
    await notify(transaction, author.id, workId, {
      type: "editor_review",
      title: "Profesyonel inceleme tamamlandı",
      message:
        stage === "first"
          ? `${title} adlı eserinin profesyonel editör incelemesi tamamlandı.`
          : `${title} adlı eserinin iki aşamalı profesyonel editör incelemesi tamamlandı.`,
    });
    const envelopes = mailTo(author, authorLetter("author_editor_completed", title));
    if (stage === "first" || !firstEditor) return { envelopes, isFinal: true };

    await notify(transaction, firstEditor.id, workId, {
      type: "editor_review",
      title: "İkinci editör raporu tamamlandı",
      message: `${title} adlı eser için ikinci editör incelemesi tamamlandı ve nihai sonuç yazara iletildi.`,
    });
    return { envelopes: [...envelopes, ...mailTo(firstEditor, secondReviewLetter(true, title))], isFinal: true };
  });
