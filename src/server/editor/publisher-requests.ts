import "server-only";

import { editorMessages } from "@/content/editor";
import type { Prisma } from "@/generated/prisma/client";
import type { PublisherReport, PublisherRequest } from "@/lib/editor/types";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";
import { authorName } from "@/server/reader/visible";

import { finishedWork } from "./works";

const listLimit = 100;

type RequestRecord = Prisma.PublisherEditorRequestGetPayload<{ include: { review: true } }>;

/** Talep tablosunun eser, yayınevi ve üye bağları kimlikle tutulur; adları ayrıca okunur. */
export async function withNames(records: RequestRecord[]): Promise<PublisherRequest[]> {
  const idsOf = (key: "workId" | "publisherId" | "requestedById") => ({ in: records.map((record) => record[key]) });
  const nameSelect = { displayName: true, fullName: true } as const;
  const [works, publishers, users] = await Promise.all([
    db().work.findMany({
      where: { id: idsOf("workId") },
      select: { id: true, slug: true, title: true, author: { select: nameSelect } },
    }),
    db().publisher.findMany({ where: { id: idsOf("publisherId") }, select: { id: true, companyName: true } }),
    db().user.findMany({ where: { id: idsOf("requestedById") }, select: { id: true, ...nameSelect } }),
  ]);

  return records.flatMap((record) => {
    const work = works.find(({ id }) => id === record.workId);
    const publisher = publishers.find(({ id }) => id === record.publisherId);
    const requester = users.find(({ id }) => id === record.requestedById);
    if (!work || !publisher || !requester) return [];

    const { id, status, requestNote, createdAt, compensationEligible, review } = record;
    return {
      id,
      status,
      note: requestNote,
      publisher: publisher.companyName,
      requester: authorName(requester),
      createdAt: createdAt.toISOString(),
      isCompensated: compensationEligible,
      work: { slug: work.slug, title: work.title, author: authorName(work.author) },
      review: review && { title: review.title, category: review.category, content: review.content },
    };
  });
}

export async function getPublisherRequests(editorId: string) {
  const find = async (
    where: Prisma.PublisherEditorRequestWhereInput,
    orderBy: Prisma.PublisherEditorRequestOrderByWithRelationInput,
  ) => withNames(await db().publisherEditorRequest.findMany({ where, orderBy, take: listLimit, include: { review: true } }));

  return {
    open: await find({ status: "waiting", assignedEditorId: null }, { createdAt: "asc" }),
    active: await find({ status: "in_progress", assignedEditorId: editorId }, { updatedAt: "desc" }),
    completed: await find({ status: "completed", assignedEditorId: editorId }, { completedAt: "desc" }),
  };
}

/** Editörün üstlendiği görev; başkasınınki ya da kapanmış olan bulunmaz. */
export async function getPublisherRequest(editorId: string, id: string) {
  const record = await db().publisherEditorRequest.findFirst({
    where: { id, assignedEditorId: editorId, status: { in: ["in_progress", "completed"] } },
    include: { review: true },
  });
  return record && (await withNames([record])).at(0);
}

type OpenRequest = Prisma.PublisherEditorRequestGetPayload<object>;

/** Talebi açan kişiye bildirim bırakır ve değişikliği denetim kaydına yazar. */
async function report(
  transaction: Transaction,
  request: OpenRequest,
  editorId: string,
  { source, title, message }: { source: string; title: string; message: string },
) {
  await transaction.notification.create({
    data: {
      userId: request.requestedById,
      type: "system",
      title,
      message,
      relatedEntityType: "publisher_editor_request",
      relatedEntityId: request.id,
    },
  });
  await audit(transaction, {
    action: "work_status_changed",
    userId: editorId,
    entity: { type: "Work", id: request.workId },
    details: { publisherEditorRequestId: request.id, publisherId: request.publisherId, source },
  });
}

/**
 * Talebi kilitleyip işlemi yürütür. Eser bu arada yayından kalktıysa işlem yapılmaz, talep
 * kapatılıp yayınevine bildirilir.
 */
async function withRequest(
  editorId: string,
  requestId: string,
  expected: Pick<OpenRequest, "status" | "assignedEditorId">,
  message: string,
  run: (transaction: Transaction, request: OpenRequest) => Promise<void>,
) {
  const isDone = await db().$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT id FROM PublisherEditorRequest WHERE id = ${requestId} FOR UPDATE`;
    const request = await transaction.publisherEditorRequest.findFirst({ where: { id: requestId, ...expected } });
    if (!request) throw new AccountError(message);

    if (await transaction.work.count({ where: { AND: [finishedWork, { id: request.workId }] } })) {
      await run(transaction, request);
      return true;
    }
    await transaction.publisherEditorRequest.update({
      where: { id: requestId },
      data: { status: "cancelled", activeKey: null },
    });
    await report(transaction, request, editorId, {
      source: "publisher_editor_request_auto_cancelled_ineligible",
      title: "Editör talebi kapatıldı",
      message:
        "Editör talebine bağlı eser artık yayınevi editör incelemesi için uygun olmadığı için talep kapatıldı.",
    });
    return false;
  });
  if (!isDone) throw new AccountError(editorMessages.requestClosed);
}

export const claimRequest = (editorId: string, requestId: string) =>
  withRequest(
    editorId,
    requestId,
    { status: "waiting", assignedEditorId: null },
    editorMessages.requestClaimed,
    async (transaction, request) => {
      const now = new Date();
      await transaction.publisherEditorRequest.update({
        where: { id: requestId },
        data: { assignedEditorId: editorId, status: "in_progress", claimedAt: now, startedAt: now },
      });
      await report(transaction, request, editorId, {
        source: "publisher_editor_request_claimed",
        title: "Editör talebiniz incelemeye alındı",
        message: "Yayınevi editör talebiniz bir İlkOku editörü tarafından incelemeye alındı.",
      });
    },
  );

/** Editör görevi bırakır; talep yeniden bütün editörlere açılır. */
export const releaseRequest = (editorId: string, requestId: string) =>
  withRequest(
    editorId,
    requestId,
    { status: "in_progress", assignedEditorId: editorId },
    editorMessages.requestNotYours,
    async (transaction, request) => {
      await transaction.publisherEditorReview.deleteMany({ where: { requestId, status: "draft" } });
      await transaction.publisherEditorRequest.update({
        where: { id: requestId },
        data: { assignedEditorId: null, status: "waiting", claimedAt: null, startedAt: null },
      });
      await report(transaction, request, editorId, {
        source: "publisher_editor_request_released",
        title: "Editör talebiniz yeniden sırada",
        message: "Talebinizi alan editör görevi bıraktı. Talep yeniden İlkOku editörlerine açıldı.",
      });
    },
  );

/** Raporu hazır olan talebin eseri ve onu açan kişi. */
export async function getReportNews(requestId: string) {
  const { workId, requestedById } = await db().publisherEditorRequest.findUniqueOrThrow({ where: { id: requestId } });
  const [work, recipient] = await Promise.all([
    db().work.findUnique({ where: { id: workId }, select: { title: true } }),
    db().user.findFirst({ where: { id: requestedById, status: "active" }, select: { email: true, fullName: true } }),
  ]);
  return work && recipient ? { recipient, work: work.title } : null;
}

export const saveRequestReport = (editorId: string, requestId: string, review: PublisherReport, isCompleted: boolean) =>
  withRequest(
    editorId,
    requestId,
    { status: "in_progress", assignedEditorId: editorId },
    editorMessages.requestNotYours,
    async (transaction, request) => {
      const completedAt = isCompleted ? new Date() : null;
      const data = { ...review, editorId, completedAt, status: isCompleted ? "completed" : "draft" } as const;
      await transaction.publisherEditorReview.upsert({
        where: { requestId },
        create: { requestId, ...data },
        update: data,
      });
      if (!isCompleted) return;

      await transaction.publisherEditorRequest.update({
        where: { id: requestId },
        data: { status: "completed", activeKey: null, completedAt },
      });
      await report(transaction, request, editorId, {
        source: "publisher_editor_request_completed",
        title: "Yayınevi editör incelemesi tamamlandı",
        message:
          "Yayıneviniz adına açılan editör incelemesi tamamlandı. Raporu Editör Talepleri alanından görüntüleyebilirsiniz.",
      });
    },
  );
