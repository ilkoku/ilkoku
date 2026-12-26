import "server-only";

import { writerMessages } from "@/content/writer";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";

import { lockWork } from "./works";

/** Yayındaki eseri genel editör havuzuna bırakır; eserin adını döndürür. */
export const requestReview = (authorId: string, workId: string): Promise<string> =>
  db().$transaction(async (transaction) => {
    const { title, status, editorReviewStatus } = await lockWork(transaction, authorId, workId);
    if (status !== "published" || editorReviewStatus !== "not_requested") {
      throw new AccountError(writerMessages.reviewUnavailable);
    }
    const waiting = {
      source: "pool",
      status: "waiting",
      editorId: null,
      invitedEmail: null,
      assignedAt: null,
      startedAt: null,
      completedAt: null,
    } as const;
    await transaction.editorReviewAssignment.upsert({
      where: { workId_stage: { workId, stage: "first" } },
      create: { workId, stage: "first", ...waiting },
      update: waiting,
    });
    await transaction.work.update({
      where: { id: workId },
      data: {
        editorReviewStatus: "requested",
        editorReviewRequestedAt: new Date(),
        editorReviewCompletedAt: null,
        assignedEditorId: null,
        assignedAt: null,
      },
    });
    return title;
  });

/** Talep yalnız hiçbir editör almamışken geri çekilir. */
export const withdrawReview = (authorId: string, workId: string) =>
  db().$transaction(async (transaction) => {
    const { editorReviewStatus } = await lockWork(transaction, authorId, workId);
    const removed = await transaction.editorReviewAssignment.deleteMany({
      where: { workId, stage: "first", status: "waiting", editorId: null },
    });
    if (editorReviewStatus !== "requested" || removed.count === 0) throw new AccountError(writerMessages.reviewClaimed);

    await transaction.work.update({
      where: { id: workId },
      data: { editorReviewStatus: "not_requested", editorReviewRequestedAt: null },
    });
    await audit(transaction, {
      action: "work_status_changed",
      userId: authorId,
      entity: { type: "Work", id: workId },
      details: { source: "writer_editor_request_withdrawn" },
    });
  });
