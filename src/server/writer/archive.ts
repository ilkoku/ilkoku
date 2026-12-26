import "server-only";

import { audit } from "@/server/account/audit";
import { db, type Transaction } from "@/server/db";

import { lockWork } from "./works";

type ArchivedWork = { id: string; title: string };
/** Arşivleyen kişi; `name` bildirimde "… tarafından arşivlendi" diye geçer. */
type Archiver = { id: string; name: "yazarı" | "yönetim" };

/**
 * Arşivlenen eserin bekleyen işlerini kapatır: editör görevleri iptal olur, yanıtlanmamış yayınevi
 * süreçleri geri çekilir ve ilgililere bildirilir. Yazılmış raporlar ve sözleşme aşaması kalır.
 */
async function closeOpenProcesses(
  transaction: Transaction,
  { id: workId, title }: ArchivedWork,
  { id: actorId, name }: Archiver,
) {
  const archivedBy = `"${title}" ${name} tarafından arşivlendi`;
  const assignments = await transaction.editorReviewAssignment.findMany({
    where: { workId, status: { in: ["waiting", "assigned", "in_progress"] } },
    select: { id: true, editorId: true },
  });
  await transaction.editorReviewAssignment.updateMany({
    where: { id: { in: assignments.map(({ id }) => id) } },
    data: { status: "cancelled" },
  });
  const editorIds = new Set(assignments.flatMap(({ editorId }) => editorId ?? []));
  await transaction.notification.createMany({
    data: [...editorIds].map((userId) => ({
      userId,
      type: "system",
      title: "İnceleme görevi kapandı",
      message: `${archivedBy}; bu eserdeki inceleme görevin kapatıldı.`,
      relatedEntityType: "work",
      relatedEntityId: workId,
    })),
  });

  // Eser geri yüklenip değişmiş metinle yayınlanabilir; eski inceleme yeni metni onaylamış sayılmaz.
  const reset = await transaction.work.updateMany({
    where: { id: workId, editorReviewStatus: { not: "not_requested" } },
    data: {
      editorReviewStatus: "not_requested",
      editorReviewRequestedAt: null,
      editorReviewCompletedAt: null,
      assignedEditorId: null,
      assignedAt: null,
    },
  });

  const submissions = await transaction.publisherSubmission.findMany({
    where: { workId, archivedAt: null, status: { in: ["pending", "reviewing"] } },
    select: {
      id: true,
      status: true,
      origin: true,
      publisher: { select: { members: { where: { active: true }, take: 50, select: { userId: true } } } },
    },
  });
  for (const { id, status, origin, publisher } of submissions) {
    await transaction.publisherSubmission.update({ where: { id }, data: { status: "withdrawn" } });
    await transaction.publisherSubmissionEvent.create({
      data: {
        submissionId: id,
        actorId,
        type: "decision_changed",
        title: "Eser arşivlendi, süreç kapandı",
        metadata: JSON.stringify({ from: status, to: "withdrawn", origin, reason: "work_archived" }),
      },
    });
    await transaction.notification.createMany({
      data: publisher.members.map(({ userId }) => ({
        userId,
        type: "system",
        title: "Eser arşivlendi",
        message: `${archivedBy}; bu eserle ilgili açık süreciniz kapatıldı.`,
        relatedEntityType: "publisher_submission",
        relatedEntityId: id,
      })),
    });
  }

  if (assignments.length + reset.count + submissions.length === 0) return;
  await audit(transaction, {
    action: "work_status_changed",
    userId: actorId,
    entity: { type: "Work", id: workId },
    details: {
      source: "work_archived_cleanup",
      cancelledEditorAssignments: assignments.length,
      editorReviewReset: reset.count === 1,
      withdrawnPublisherSubmissions: submissions.length,
    },
  });
}

/** Eseri okurlara kapatır ve süren işlerini sonlandırır. Eser satırı kilitli olmalıdır. */
export async function moveToArchive(transaction: Transaction, work: ArchivedWork, archiver: Archiver) {
  await transaction.work.update({
    where: { id: work.id },
    data: { status: "archived", archivedAt: new Date(), visibility: "private" },
  });
  await closeOpenProcesses(transaction, work, archiver);
}

/** Eser taslak olarak döner; okura açılması için yazarın yeniden yayınlaması gerekir. */
export const restoreAsDraft = (transaction: Transaction, workId: string) =>
  transaction.work.update({
    where: { id: workId },
    data: { status: "draft", archivedAt: null, visibility: "private", publishedAt: null },
  });

export const archiveWork = (authorId: string, workId: string) =>
  db().$transaction(async (transaction) => {
    const { title, status } = await lockWork(transaction, authorId, workId);
    if (status !== "archived") await moveToArchive(transaction, { id: workId, title }, { id: authorId, name: "yazarı" });
  });

export const unarchiveWork = (authorId: string, workId: string) =>
  db().$transaction(async (transaction) => {
    const { status } = await lockWork(transaction, authorId, workId);
    if (status === "archived") await restoreAsDraft(transaction, workId);
  });
