import type { Prisma } from "@/generated/prisma/client";

const OPEN_ASSIGNMENT_STATUSES = ["waiting", "assigned", "in_progress"] as const;
const OPEN_SUBMISSION_STATUSES = ["pending", "reviewing"] as const;

/**
 * Arşivlenen eser okura kapanır; onu bekleyen editör görevleri ve yanıt
 * bekleyen yayınevi süreçleri de kapanmalı, yoksa editör erişemediği bir eserde
 * görevli kalır, yayınevi cevap gelmeyecek bir teklifi bekler.
 *
 * Editör inceleme rozeti de sıfırlanır: geri yüklenen eser taslak olur ve
 * değişmiş içerikle yeniden yayımlanabilir; eski rozet yeni metni
 * onaylamamalı. Yazılmış raporlar silinmez, yazar yine görür ve yeniden
 * yayımladıktan sonra yeni inceleme isteyebilir.
 *
 * Kabul edilmiş yayınevi süreçleri (sözleşme aşaması) bilinçli olarak
 * değiştirilmez.
 */
export async function closeOpenProcessesForArchivedWork(
  transaction: Prisma.TransactionClient,
  input: {
    actorId: string;
    workId: string;
    workTitle: string;
  },
) {
  const assignments = await transaction.editorReviewAssignment.findMany({
    where: {
      status: { in: [...OPEN_ASSIGNMENT_STATUSES] },
      workId: input.workId,
    },
    select: { editorId: true, id: true },
  });

  if (assignments.length) {
    await transaction.editorReviewAssignment.updateMany({
      where: { id: { in: assignments.map((assignment) => assignment.id) } },
      data: { status: "cancelled" },
    });
  }

  const editorIds = [
    ...new Set(
      assignments
        .map((assignment) => assignment.editorId)
        .filter((editorId): editorId is string => Boolean(editorId)),
    ),
  ];

  if (editorIds.length) {
    await transaction.notification.createMany({
      data: editorIds.map((userId) => ({
        message: `"${input.workTitle}" yazarı tarafından arşivlendi; bu eserdeki inceleme görevin kapatıldı.`,
        relatedEntityId: input.workId,
        relatedEntityType: "work",
        title: "İnceleme görevi kapandı",
        type: "system" as const,
        userId,
      })),
    });
  }

  const reviewReset = await transaction.work.updateMany({
    where: {
      editorReviewStatus: { not: "not_requested" },
      id: input.workId,
    },
    data: {
      assignedAt: null,
      assignedEditorId: null,
      editorReviewCompletedAt: null,
      editorReviewRequestedAt: null,
      editorReviewStatus: "not_requested",
    },
  });

  const submissions = await transaction.publisherSubmission.findMany({
    where: {
      archivedAt: null,
      status: { in: [...OPEN_SUBMISSION_STATUSES] },
      workId: input.workId,
    },
    select: {
      id: true,
      origin: true,
      publisher: {
        select: {
          members: {
            where: { active: true },
            select: { userId: true },
            take: 50,
          },
        },
      },
      status: true,
    },
  });

  for (const submission of submissions) {
    const updated = await transaction.publisherSubmission.updateMany({
      where: { id: submission.id, status: submission.status },
      data: { status: "withdrawn" },
    });

    if (updated.count !== 1) continue;

    await transaction.publisherSubmissionEvent.create({
      data: {
        actorId: input.actorId,
        metadata: JSON.stringify({
          from: submission.status,
          origin: submission.origin,
          reason: "work_archived",
          to: "withdrawn",
        }),
        submissionId: submission.id,
        title: "Eser arşivlendi, süreç kapandı",
        type: "decision_changed",
      },
    });

    const recipients = submission.publisher.members.map((member) => member.userId);

    if (recipients.length) {
      await transaction.notification.createMany({
        data: recipients.map((userId) => ({
          message: `"${input.workTitle}" yazarı tarafından arşivlendi; bu eserle ilgili açık süreciniz kapatıldı.`,
          relatedEntityId: submission.id,
          relatedEntityType: "publisher_submission",
          title: "Eser arşivlendi",
          type: "system" as const,
          userId,
        })),
      });
    }
  }

  if (assignments.length || reviewReset.count || submissions.length) {
    await transaction.auditLog.create({
      data: {
        action: "work_status_changed",
        actorId: input.actorId,
        entityId: input.workId,
        entityType: "Work",
        metadata: JSON.stringify({
          cancelledEditorAssignments: assignments.length,
          editorReviewReset: reviewReset.count === 1,
          source: "work_archived_cleanup",
          withdrawnPublisherSubmissions: submissions.length,
        }),
      },
    });
  }
}
