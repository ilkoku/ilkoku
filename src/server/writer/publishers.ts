import "server-only";

import { publishingContractEntity, publishingNews } from "@/content/admin/legal";
import { publishersPage as page } from "@/content/publishers";
import type { Prisma } from "@/generated/prisma/client";
import type { Offer, Publisher, Submission } from "@/lib/writer/submissions";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";
import { notifyPublisher } from "@/server/publisher/notify";

export async function getPublishers(): Promise<Publisher[]> {
  const publishers = await db().publisher.findMany({
    where: { active: true, verified: true, archivedAt: null },
    orderBy: { companyName: "asc" },
    select: { id: true, companyName: true, description: true, websiteUrl: true, logoUrl: true },
  });
  return publishers.map(({ companyName, ...publisher }) => ({ ...publisher, name: companyName }));
}

/** Yanıt bekleyen ve kapanmış teklifler; kabul edilen teklif süreçler arasına geçer. */
export async function getOffers(authorId: string): Promise<Offer[]> {
  const offers = await db().publisherSubmission.findMany({
    where: {
      authorId,
      archivedAt: null,
      origin: "publisher_offer",
      status: { in: ["pending", "rejected", "withdrawn"] },
    },
    orderBy: { submittedAt: "desc" },
    take: 50,
    include: { publisher: { select: { companyName: true } }, work: { select: { title: true } } },
  });
  return offers.map(({ id, status, publisher, work, coverLetter, submittedAt }) => ({
    id,
    status: status as Offer["status"],
    publisher: publisher.companyName,
    work: work.title,
    message: coverLetter,
    submittedAt: submittedAt.toISOString(),
  }));
}

export async function getSubmissions(authorId: string): Promise<Submission[]> {
  const submissions = await db().publisherSubmission.findMany({
    where: {
      authorId,
      OR: [
        // Geri çekilen başvuru arşivlenir ama yazarın geçmişinde kalır.
        { origin: "author_submission", OR: [{ archivedAt: null }, { status: "withdrawn" }] },
        { origin: "publisher_offer", status: "accepted", archivedAt: null },
      ],
    },
    orderBy: { updatedAt: "desc" },
    include: {
      publisher: { select: { companyName: true } },
      work: { select: { title: true } },
      contract: true,
      publicationPlan: true,
    },
  });

  return submissions.map(({ publisher, work, contract, publicationPlan: plan, ...submission }) => ({
    id: submission.id,
    publisherId: submission.publisherId,
    publisher: publisher.companyName,
    work: work.title,
    status: submission.status,
    coverLetter: submission.coverLetter,
    note: submission.publisherNote,
    submittedAt: submission.submittedAt.toISOString(),
    updatedAt: submission.updatedAt.toISOString(),
    contract:
      contract && contract.status !== "draft"
        ? {
            status: contract.status,
            version: contract.version,
            royalty: contract.royaltyPercentage.toString(),
            advance: contract.advanceAmount?.toNumber() ?? null,
            months: contract.rightsPeriodMonths,
            territory: contract.territory,
            notes: contract.notes,
            sentAt: contract.sentAt?.toISOString() ?? null,
          }
        : null,
    plan: plan && {
      status: plan.status,
      cover: plan.coverStatus,
      layout: plan.layoutStatus,
      isbn: plan.isbn,
      printRun: plan.printRun,
      targetDate: plan.targetPublicationDate?.toISOString() ?? null,
    },
  }));
}

/** Yayınevlerinin yazara gönderdiği sözleşmeler; ayrıntısı sürecin kartındadır. */
export const getPublishingContracts = async (authorId: string) =>
  (await getSubmissions(authorId)).flatMap(({ id, publisher, work, contract }) =>
    contract ? [{ id, publisher, work, status: contract.status, version: contract.version }] : [],
  );

export type OfferDecision = "accepted" | "rejected";

/** Süreci başlatan kişi; yazarın yanıtı ona e-postayla da gider. */
const starterEvent = {
  where: { type: "submitted" },
  orderBy: { createdAt: "asc" },
  take: 1,
  select: { actor: { select: { id: true, email: true, fullName: true, emailVerified: true, status: true } } },
} satisfies Prisma.PublisherSubmission$eventsArgs;

/** Yazarın teklife yanıtı. Teklifi gönderen çalışana e-posta gidecekse alıcısını döndürür. */
export const answerOffer = (authorId: string, id: string, decision: OfferDecision) =>
  db().$transaction(async (transaction) => {
    // Koşullu güncelleme: yayınevi aynı anda teklifi geri çekerse yalnız biri geçerli olur.
    const { count } = await transaction.publisherSubmission.updateMany({
      where: { id, authorId, origin: "publisher_offer", status: "pending", archivedAt: null },
      data: { status: decision },
    });
    if (count === 0) throw new AccountError(page.offers.unavailable);

    const offer = await transaction.publisherSubmission.findUniqueOrThrow({
      where: { id },
      select: {
        id: true,
        publisherId: true,
        work: { select: { title: true } },
        events: starterEvent,
      },
    });
    const isAccepted = decision === "accepted";
    await transaction.publisherSubmissionEvent.create({
      data: {
        submissionId: id,
        actorId: authorId,
        type: "decision_changed",
        title: isAccepted ? "Yazar teklifi kabul etti" : "Yazar teklifi reddetti",
        metadata: JSON.stringify({ from: "pending", origin: "publisher_offer", to: decision }),
      },
    });
    await notifyPublisher(transaction, offer, {
      title: isAccepted ? "Teklifiniz kabul edildi" : "Teklifiniz reddedildi",
      message: isAccepted
        ? `"${offer.work.title}" eserinin yazarı teklifinizi kabul etti. Sözleşme ve yayın planı adımlarına geçebilirsiniz.`
        : `"${offer.work.title}" eserinin yazarı teklifinizi reddetti.`,
    });

    const sender = offer.events.at(0)?.actor;
    return {
      workTitle: offer.work.title,
      recipient: sender?.emailVerified && sender.status === "active" ? sender : null,
    };
  });

/** Yazarın yayın sözleşmesine yanıtı; yalnız ekranında okuduğu sürüm için geçerlidir. Mektubun alıcısını döndürür. */
export const answerPublishingContract = (
  authorId: string,
  id: string,
  { version, decision, reason }: { version: number; decision: OfferDecision; reason: string | null },
) =>
  db().$transaction(async (transaction) => {
    const now = new Date();
    // Koşullu güncelleme: yönetim aynı anda sözleşmeyi geri alırsa yalnız biri geçerli olur.
    const { count } = await transaction.publishingContract.updateMany({
      where: { submissionId: id, status: "sent", version, submission: { is: { authorId, status: "accepted", archivedAt: null } } },
      data: { status: decision, ...(decision === "accepted" ? { acceptedAt: now } : { rejectedAt: now }) },
    });
    if (count === 0) throw new AccountError(page.contractAnswer.unavailable);

    const { publisherId, work, contract, events } = await transaction.publisherSubmission.findUniqueOrThrow({
      where: { id },
      select: {
        publisherId: true,
        work: { select: { id: true, title: true } },
        contract: { select: { createdById: true } },
        events: starterEvent,
      },
    });
    const { title, message } = publishingNews[decision];
    await transaction.publisherSubmissionEvent.create({
      data: {
        submissionId: id,
        actorId: authorId,
        type: "contract_requested",
        title,
        detail: reason,
        metadata: JSON.stringify({ to: decision, version }),
      },
    });
    await audit(transaction, {
      action: "work_status_changed",
      userId: authorId,
      entity: { type: "Work", id: work.id },
      details: { source: "publishing_contract", publisherSubmissionId: id, to: decision, version },
    });
    const texts = { title, message: message(work.title) };
    await notifyPublisher(transaction, { publisherId, id }, texts);
    if (contract) {
      await transaction.notification.create({
        data: {
          ...texts,
          userId: contract.createdById,
          type: "system",
          relatedEntityType: publishingContractEntity,
          relatedEntityId: id,
        },
      });
    }
    // Eserini kendisi göndermiş yazarın sürecini başlatan yazardır; kendi yanıtı ona yazılmaz.
    const starter = events.at(0)?.actor;
    const canReceive = starter?.emailVerified && starter.status === "active" && starter.id !== authorId;
    return { workTitle: work.title, recipient: canReceive ? starter : null };
  });

export const withdrawSubmission = (authorId: string, id: string) =>
  db().$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT id FROM PublisherSubmission WHERE id = ${id} FOR UPDATE`;
    const submission = await transaction.publisherSubmission.findFirst({
      where: {
        id,
        authorId,
        origin: "author_submission",
        archivedAt: null,
        status: { in: ["pending", "reviewing"] },
      },
      select: { id: true, publisherId: true, workId: true, status: true, work: { select: { title: true } } },
    });
    if (!submission) throw new AccountError(page.submissions.unavailable);

    await transaction.publisherSubmission.update({ where: { id }, data: { status: "withdrawn", archivedAt: new Date() } });
    await audit(transaction, {
      action: "work_status_changed",
      userId: authorId,
      entity: { type: "Work", id: submission.workId },
      details: {
        source: "publisher_submission_withdrawn",
        publisherSubmissionId: id,
        publisherId: submission.publisherId,
        from: submission.status,
        to: "withdrawn",
      },
    });
    await notifyPublisher(transaction, submission, {
      title: "Başvuru güncellendi",
      message: `${submission.work.title} başvurusu yazar tarafından geri çekildi.`,
    });
  });
