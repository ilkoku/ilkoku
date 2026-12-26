import "server-only";

import { requestsPage } from "@/content/publisher";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db, isDuplicate } from "@/server/db";
import { withNames } from "@/server/editor/publisher-requests";
import { finishedWork } from "@/server/editor/works";
import { authorName } from "@/server/reader/visible";

import { confirmMember, type Member } from "./access";

const listLimit = 100;

/** Yayınevinin talepleri, üstlenen editörün adıyla. Raporun yalnız teslim edilmişi görünür. */
export async function getRequests({ publisherId }: Member) {
  const records = await db().publisherEditorRequest.findMany({
    where: { publisherId },
    orderBy: { createdAt: "desc" },
    take: listLimit,
    include: { review: true },
  });
  const editors = await db().user.findMany({
    where: { id: { in: records.flatMap(({ assignedEditorId }) => assignedEditorId ?? []) } },
    select: { id: true, displayName: true, fullName: true },
  });

  return (await withNames(records)).map((request) => {
    const editorId = records.find(({ id }) => id === request.id)?.assignedEditorId;
    const editor = editors.find(({ id }) => id === editorId);
    return {
      ...request,
      editor: editor ? authorName(editor) : null,
      review: request.status === "completed" ? request.review : null,
    };
  });
}

export async function createRequest(member: Member, workId: string, note: string) {
  const { publisherId, userId } = member;
  try {
    await db().$transaction(async (transaction) => {
      await confirmMember(transaction, member, "request_editor_review");
      const isEligible = await transaction.work.count({ where: { AND: [finishedWork, { id: workId }] } });
      if (!isEligible) throw new AccountError(requestsPage.form.ineligible);

      const { id } = await transaction.publisherEditorRequest.create({
        data: {
          publisherId,
          workId,
          requestedById: userId,
          requestNote: note,
          status: "waiting",
          compensationEligible: true,
          // Benzersiz anahtar: bir eser için yayınevi başına tek açık talep olur.
          activeKey: `${publisherId}:${workId}`,
        },
      });
      await audit(transaction, {
        action: "work_status_changed",
        userId,
        entity: { type: "Work", id: workId },
        details: { source: "publisher_editor_request_created", publisherEditorRequestId: id, publisherId },
      });
    });
  } catch (error) {
    if (isDuplicate(error)) throw new AccountError(requestsPage.form.active);
    throw error;
  }
}

/** Yalnız henüz hiçbir editörün almadığı talep iptal edilebilir. */
export const cancelRequest = (member: Member, id: string) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "request_editor_review");
    const { publisherId, userId } = member;
    const { count } = await transaction.publisherEditorRequest.updateMany({
      where: { id, publisherId, status: "waiting", assignedEditorId: null },
      data: { status: "cancelled", activeKey: null },
    });
    if (count === 0) throw new AccountError(requestsPage.notCancellable);

    const request = await transaction.publisherEditorRequest.findUniqueOrThrow({
      where: { id },
      select: { workId: true, requestedById: true },
    });
    await audit(transaction, {
      action: "work_status_changed",
      userId,
      entity: { type: "Work", id: request.workId },
      details: { source: "publisher_editor_request_cancelled", publisherEditorRequestId: id, publisherId },
    });
    if (request.requestedById === userId) return;

    await transaction.notification.create({
      data: {
        userId: request.requestedById,
        type: "system",
        title: "Editör talebi iptal edildi",
        message: "Açtığınız yayınevi editör talebi, yayınevinizde yetkili bir ekip üyesi tarafından iptal edildi.",
        relatedEntityType: "publisher_editor_request",
        relatedEntityId: id,
      },
    });
  });
