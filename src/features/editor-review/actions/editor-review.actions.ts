"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/current-user";
import {
  sendAuthorReviewRequestReceivedEmail,
} from "@/lib/email/editor-emails";
import { prisma } from "@/lib/prisma";

export async function submitForEditorAction(
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();

  if (!user || user.role !== "writer") {
    throw new Error("EDITOR_SUBMISSION_PERMISSION_DENIED");
  }

  const workId = String(
    formData.get("workId") ?? "",
  ).trim();

  if (!workId) {
    throw new Error("WORK_ID_REQUIRED");
  }

  const requestedAt = new Date();

  const submitted = await prisma.$transaction(
    async (transaction) => {
      const work = await transaction.work.findFirst({
        where: {
          archivedAt: null,
          authorId: user.id,
          editorReviewStatus: "not_requested",
          id: workId,
          status: "published",
        },
        select: {
          author: {
            select: {
              email: true,
              fullName: true,
            },
          },
          id: true,
          title: true,
        },
      });

      if (!work) {
        return null;
      }

      const updated = await transaction.work.updateMany({
        where: {
          archivedAt: null,
          authorId: user.id,
          editorReviewStatus: "not_requested",
          id: work.id,
          status: "published",
        },
        data: {
          assignedAt: null,
          assignedEditorId: null,
          editorReviewCompletedAt: null,
          editorReviewRequestedAt: requestedAt,
          editorReviewStatus: "requested",
        },
      });

      if (updated.count !== 1) {
        return null;
      }

      await transaction.editorReviewAssignment.upsert({
        where: {
          workId_stage: {
            stage: "first",
            workId: work.id,
          },
        },
        create: {
          source: "pool",
          stage: "first",
          status: "waiting",
          workId: work.id,
        },
        update: {
          assignedAt: null,
          completedAt: null,
          editorId: null,
          invitedEmail: null,
          source: "pool",
          startedAt: null,
          status: "waiting",
        },
      });

      return work;
    },
  );

  if (!submitted) {
    throw new Error("WORK_NOT_FOUND");
  }

  try {
    await sendAuthorReviewRequestReceivedEmail({
      email: submitted.author.email,
      fullName: submitted.author.fullName,
      workId: submitted.id,
      workTitle: submitted.title,
    });
  } catch (emailError) {
    console.error(
      "EDITOR_EMAIL_DELIVERY_FAILED",
      {
        event: "editor_review_requested",
        workId: submitted.id,
        error:
          emailError instanceof Error
            ? emailError.message
            : "UNKNOWN_ERROR",
      },
    );
  }

  revalidatePath("/yazar");
  revalidatePath("/eserlerim");
  revalidatePath("/yazmaya-devam");
  revalidatePath("/geri-bildirimler");
  revalidatePath("/editor/kesfet");
  revalidatePath("/editor/talepler");
}

/**
 * Lets the writer take back an editor review request while no editor has
 * picked it up yet. Once an editor has claimed the work the request can
 * only be returned to the pool by that editor or an admin.
 */
export async function withdrawEditorRequestAction(
  formData: FormData,
): Promise<void> {
  const user = await getCurrentUser();

  if (!user || user.role !== "writer") {
    throw new Error("EDITOR_SUBMISSION_PERMISSION_DENIED");
  }

  const workId = String(formData.get("workId") ?? "").trim();

  if (!workId) {
    throw new Error("WORK_ID_REQUIRED");
  }

  const withdrawn = await prisma.$transaction(async (transaction) => {
    const removed = await transaction.editorReviewAssignment.deleteMany({
      where: {
        editorId: null,
        stage: "first",
        status: "waiting",
        workId,
        work: {
          assignedEditorId: null,
          authorId: user.id,
          editorReviewStatus: "requested",
        },
      },
    });

    if (removed.count !== 1) {
      return false;
    }

    const updated = await transaction.work.updateMany({
      where: {
        assignedEditorId: null,
        authorId: user.id,
        editorReviewStatus: "requested",
        id: workId,
      },
      data: {
        editorReviewRequestedAt: null,
        editorReviewStatus: "not_requested",
      },
    });

    if (updated.count !== 1) {
      throw new Error("EDITOR_REQUEST_STATE_CHANGED");
    }

    await transaction.auditLog.create({
      data: {
        action: "work_status_changed",
        actorId: user.id,
        entityId: workId,
        entityType: "Work",
        metadata: JSON.stringify({
          newStatus: "not_requested",
          oldStatus: "requested",
          source: "writer_editor_request_withdrawn",
        }),
      },
    });

    return true;
  });

  if (!withdrawn) {
    // An editor claimed the work in the meantime; the page will show it.
    throw new Error("EDITOR_REQUEST_ALREADY_CLAIMED");
  }

  revalidatePath("/yazar");
  revalidatePath("/eserlerim");
  revalidatePath("/geri-bildirimler");
  revalidatePath("/editor/kesfet");
  revalidatePath("/editor/talepler");
}
