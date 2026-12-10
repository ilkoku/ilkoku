"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";
import { prisma } from "@/lib/prisma";
import {
  assignWaitingReviewToEditor,
  returnEditorReviewToPool,
  type ReviewStage,
} from "./review-pool";
import type { EditorActionState } from "./types";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function stageOf(formData: FormData): ReviewStage | null {
  const stage = text(formData, "stage");
  return stage === "first" || stage === "second" ? stage : null;
}

function revalidateReviewSurfaces(workId: string) {
  revalidatePath("/editor");
  revalidatePath("/editor/talepler");
  revalidatePath("/editor/incelemeler");
  revalidatePath("/eserlerim");
  revalidatePath("/geri-bildirimler");
  revalidatePath("/admin/eserler");
  revalidatePath(`/admin/eserler/${workId}`);
}

async function audit(input: {
  actorId: string;
  newStatus: string;
  oldStatus: string;
  source: string;
  workId: string;
  extra?: Record<string, string>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        action: "work_status_changed",
        actorId: input.actorId,
        entityId: input.workId,
        entityType: "Work",
        metadata: JSON.stringify({
          newStatus: input.newStatus,
          oldStatus: input.oldStatus,
          source: input.source,
          ...input.extra,
        }),
      },
    });
  } catch (error) {
    console.error("EDITOR_AUDIT_LOG_FAILED", {
      error: error instanceof Error ? error.message : "UNKNOWN_ERROR",
      source: input.source,
      workId: input.workId,
    });
  }
}

/** Editor gives up a review they picked up; it goes back to the pool. */
export async function releaseEditorReviewAction(
  _state: EditorActionState,
  formData: FormData,
): Promise<EditorActionState> {
  const editor = await getCurrentUser();

  if (!editor || editor.role !== "editor") {
    return { message: "Bu işlem için editör hesabı gerekir.", status: "error" };
  }

  const workId = text(formData, "workId");
  const stage = stageOf(formData);

  if (!workId || !stage) {
    return { message: "Eser bilgisi bulunamadı.", status: "error" };
  }

  const released = await prisma.$transaction((transaction) =>
    returnEditorReviewToPool(transaction, {
      editorId: editor.id,
      stage,
      workId,
    }),
  );

  if (!released) {
    return {
      message: "Bu inceleme artık sende görünmüyor; sayfayı yenile.",
      status: "error",
    };
  }

  await audit({
    actorId: editor.id,
    newStatus: stage === "first" ? "requested" : "awaiting_second_editor",
    oldStatus: stage === "first" ? "in_progress" : "second_in_progress",
    source:
      stage === "first"
        ? "editor_first_review_released"
        : "editor_second_review_released",
    workId,
  });

  revalidateReviewSurfaces(workId);
  redirect("/editor/incelemeler");
}

async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user) redirect("/giris?sonraki=/admin");
  if (user.role !== "admin") redirect("/erisim-reddedildi?kaynak=admin");

  return user;
}

/** Admin: take an active review away from its editor and reopen the pool. */
export async function adminReturnReviewToPoolAction(formData: FormData) {
  const admin = await requireAdmin();
  const workId = text(formData, "workId");
  const stage = stageOf(formData);

  if (!workId || !stage) throw new Error("INVALID_REVIEW_INPUT");

  const released = await prisma.$transaction(async (transaction) => {
    const result = await returnEditorReviewToPool(transaction, {
      stage,
      workId,
    });

    if (result?.previousEditorId) {
      await transaction.notification.create({
        data: {
          message:
            "Yönetici bu inceleme görevini editör havuzuna geri aldı. Taslak raporun silindi.",
          relatedEntityId: workId,
          relatedEntityType: "work",
          title: "İnceleme görevi geri alındı",
          type: "editor_review",
          userId: result.previousEditorId,
        },
      });
    }

    return result;
  });

  if (!released) throw new Error("EDITOR_REVIEW_STATE_CHANGED");

  await audit({
    actorId: admin.id,
    extra: { previousEditorId: released.previousEditorId ?? "" },
    newStatus: stage === "first" ? "requested" : "awaiting_second_editor",
    oldStatus: stage === "first" ? "in_progress" : "second_in_progress",
    source: "admin_review_returned_to_pool",
    workId,
  });

  revalidateReviewSurfaces(workId);
}

/** Admin: give a waiting review straight to a chosen platform editor. */
export async function adminAssignReviewEditorAction(formData: FormData) {
  const admin = await requireAdmin();
  const workId = text(formData, "workId");
  const editorId = text(formData, "editorId");

  if (!workId || !editorId) throw new Error("INVALID_REVIEW_INPUT");

  const assigned = await prisma.$transaction(async (transaction) => {
    const result = await assignWaitingReviewToEditor(transaction, {
      editorId,
      workId,
    });

    if (!result) return null;

    await transaction.notification.create({
      data: {
        message: `Yönetici "${result.title}" eserinin ${
          result.stage === "first" ? "birinci" : "ikinci"
        } editör incelemesini sana atadı.`,
        relatedEntityId: workId,
        relatedEntityType: "work",
        title: "Sana inceleme görevi atandı",
        type: "editor_review",
        userId: editorId,
      },
    });

    await transaction.notification.create({
      data: {
        message:
          result.stage === "first"
            ? `${result.title} adlı eseriniz profesyonel editör incelemesine alındı.`
            : `${result.title} adlı eseriniz için ikinci editör bağımsız incelemeye başladı.`,
        relatedEntityId: workId,
        relatedEntityType: "work",
        title:
          result.stage === "first"
            ? "Editör eserinizi seçti"
            : "İkinci editör incelemesi başladı",
        type: "editor_review",
        userId: result.authorId,
      },
    });

    return result;
  });

  if (!assigned) throw new Error("EDITOR_REVIEW_STATE_CHANGED");

  await audit({
    actorId: admin.id,
    extra: { editorId },
    newStatus: assigned.stage === "first" ? "in_progress" : "second_in_progress",
    oldStatus: assigned.stage === "first" ? "requested" : "awaiting_second_editor",
    source: "admin_review_assigned_editor",
    workId,
  });

  revalidateReviewSurfaces(workId);
}
