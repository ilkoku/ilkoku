import type { Prisma } from "@/generated/prisma/client";

export type ReviewStage = "first" | "second";

const ACTIVE_ASSIGNMENT_STATUSES = ["assigned", "in_progress"] as const;

/**
 * Puts an active editor review back into the editor pool.
 *
 * - First stage: work goes back to "requested", the first editor is
 *   unassigned and the private draft report is dropped.
 * - Second stage: work goes back to "awaiting_second_editor"; the first
 *   editor's completed report stays.
 *
 * When `editorId` is given only that editor's own assignment is released
 * (editor "bırak"); admins call it without one.
 *
 * Returns the released assignment's previous editor, or null when there was
 * nothing active to release (state changed in the meantime).
 */
export async function returnEditorReviewToPool(
  transaction: Prisma.TransactionClient,
  input: {
    editorId?: string;
    stage: ReviewStage;
    workId: string;
  },
): Promise<{ previousEditorId: string | null } | null> {
  const assignment = await transaction.editorReviewAssignment.findFirst({
    where: {
      stage: input.stage,
      status: { in: [...ACTIVE_ASSIGNMENT_STATUSES] },
      workId: input.workId,
      ...(input.editorId ? { editorId: input.editorId } : {}),
      work: {
        editorReviewStatus:
          input.stage === "first" ? "in_progress" : "second_in_progress",
      },
    },
    select: { editorId: true, id: true },
  });

  if (!assignment) return null;

  await transaction.editorReviewAssignment.update({
    where: { id: assignment.id },
    data: {
      assignedAt: null,
      completedAt: null,
      editorId: null,
      invitedEmail: null,
      source: "pool",
      startedAt: null,
      status: "waiting",
    },
  });

  await transaction.editorFeedback.deleteMany({
    where: {
      assignmentId: assignment.id,
      reportStatus: "draft",
    },
  });

  const updated = await transaction.work.updateMany({
    where: {
      editorReviewStatus:
        input.stage === "first" ? "in_progress" : "second_in_progress",
      id: input.workId,
    },
    data:
      input.stage === "first"
        ? {
            assignedAt: null,
            assignedEditorId: null,
            editorReviewStatus: "requested",
          }
        : {
            editorReviewStatus: "awaiting_second_editor",
          },
  });

  if (updated.count !== 1) {
    throw new Error("EDITOR_REVIEW_STATE_CHANGED");
  }

  return { previousEditorId: assignment.editorId };
}

/**
 * Admin: hands a review that waits in the pool to a specific platform
 * editor. Works for whichever stage is currently waiting.
 */
export async function assignWaitingReviewToEditor(
  transaction: Prisma.TransactionClient,
  input: {
    editorId: string;
    workId: string;
  },
): Promise<{ stage: ReviewStage; title: string; authorId: string } | null> {
  const work = await transaction.work.findFirst({
    where: {
      archivedAt: null,
      editorReviewStatus: { in: ["requested", "awaiting_second_editor"] },
      id: input.workId,
      status: "published",
    },
    select: {
      assignedEditorId: true,
      authorId: true,
      editorReviewStatus: true,
      title: true,
    },
  });

  if (!work) return null;

  const stage: ReviewStage =
    work.editorReviewStatus === "requested" ? "first" : "second";

  if (
    input.editorId === work.authorId ||
    (stage === "second" && input.editorId === work.assignedEditorId)
  ) {
    throw new Error("EDITOR_NOT_ELIGIBLE");
  }

  const editor = await transaction.user.findFirst({
    where: {
      deletedAt: null,
      id: input.editorId,
      role: "editor",
      status: "active",
    },
    select: { id: true },
  });

  if (!editor) {
    throw new Error("EDITOR_NOT_ELIGIBLE");
  }

  const now = new Date();
  const existing = await transaction.editorReviewAssignment.findUnique({
    where: { workId_stage: { stage, workId: input.workId } },
    select: { status: true },
  });

  // A second stage that was only marked "awaiting" (no pool row yet) has no
  // assignment; anything already picked up is not ours to take over.
  if (existing && existing.status !== "waiting") return null;

  const assignmentData = {
    assignedAt: now,
    completedAt: null,
    editorId: editor.id,
    invitedEmail: null,
    source: "specific_editor" as const,
    startedAt: now,
    status: "in_progress" as const,
  };

  await transaction.editorReviewAssignment.upsert({
    where: { workId_stage: { stage, workId: input.workId } },
    create: { ...assignmentData, stage, workId: input.workId },
    update: assignmentData,
  });

  const updated = await transaction.work.updateMany({
    where: {
      editorReviewStatus: work.editorReviewStatus,
      id: input.workId,
    },
    data:
      stage === "first"
        ? {
            assignedAt: now,
            assignedEditorId: editor.id,
            editorReviewStatus: "in_progress",
          }
        : {
            editorReviewStatus: "second_in_progress",
          },
  });

  if (updated.count !== 1) {
    throw new Error("EDITOR_REVIEW_STATE_CHANGED");
  }

  return { authorId: work.authorId, stage, title: work.title };
}
