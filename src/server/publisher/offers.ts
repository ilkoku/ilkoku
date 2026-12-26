import "server-only";

import { offerPanel } from "@/content/publisher";
import type { PublisherSubmissionStatus } from "@/generated/prisma/client";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";
import { authorName, visibleWork } from "@/server/reader/visible";

import { confirmMember, type Member } from "./access";
import { notifyAuthor } from "./submissions";

export type LatestOffer = { id: string; status: PublisherSubmissionStatus };

export const getLatestOffer = ({ publisherId }: Member, workId: string): Promise<LatestOffer | null> =>
  db().publisherSubmission.findFirst({
    where: { publisherId, workId, origin: "publisher_offer", archivedAt: null },
    orderBy: { submittedAt: "desc" },
    select: { id: true, status: true },
  });

const listedOffers = 100;

export type SentOffer = { id: string; status: PublisherSubmissionStatus; author: string; work: string; submittedAt: string };

/** Gönderilen teklifler; `onlyPending` yalnız yazarın yanıtını bekleyenleri verir. */
export async function getSentOffers({ publisherId }: Member, onlyPending = false): Promise<SentOffer[]> {
  const offers = await db().publisherSubmission.findMany({
    where: { publisherId, origin: "publisher_offer", status: onlyPending ? "pending" : undefined, archivedAt: null },
    orderBy: { submittedAt: "desc" },
    take: listedOffers,
    select: {
      id: true,
      status: true,
      submittedAt: true,
      author: { select: { displayName: true, fullName: true } },
      work: { select: { title: true } },
    },
  });
  return offers.map(({ author, work, submittedAt, ...offer }) => ({
    ...offer,
    work: work.title,
    author: authorName(author),
    submittedAt: submittedAt.toISOString(),
  }));
}

/** Yazara teklif gönderir ve e-postanın alıcısını döndürür. */
export const sendOffer = (member: Member, workId: string, message: string) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "decide_submission");
    // Aynı eser için iki eşzamanlı teklif oluşmasın.
    await transaction.$queryRaw`SELECT id FROM Work WHERE id = ${workId} FOR UPDATE`;
    const work = await transaction.work.findFirst({
      where: { AND: [visibleWork(true), { id: workId }] },
      select: { title: true, author: { select: { id: true, email: true, fullName: true, emailVerified: true } } },
    });
    if (!work) throw new AccountError(offerPanel.workNotFound);

    const { publisherId } = member;
    const open = await transaction.publisherSubmission.count({
      where: { publisherId, workId, archivedAt: null, status: { in: ["pending", "reviewing", "accepted"] } },
    });
    if (open > 0) throw new AccountError(offerPanel.alreadyOpen);

    const { author, title } = work;
    const { id } = await transaction.publisherSubmission.create({
      data: { publisherId, workId, authorId: author.id, origin: "publisher_offer", status: "pending", coverLetter: message },
    });
    await transaction.publisherSubmissionEvent.create({
      data: {
        submissionId: id,
        actorId: member.userId,
        type: "submitted",
        title: "Yayınevi teklif gönderdi",
        detail: message,
        metadata: JSON.stringify({ origin: "publisher_offer", to: "pending" }),
      },
    });
    await notifyAuthor(transaction, id, author.id, {
      title: "Yeni yayınevi teklifi",
      message: `${member.publisher}, "${title}" eserin için yayın teklifi gönderdi.`,
    });
    return { id, work: title, recipient: author.emailVerified ? author : null };
  });

export const withdrawOffer = (member: Member, id: string) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "decide_submission");
    // Koşullu güncelleme: yazar aynı anda yanıt verirse yalnız biri geçerli olur.
    const { count } = await transaction.publisherSubmission.updateMany({
      where: { id, publisherId: member.publisherId, origin: "publisher_offer", status: "pending", archivedAt: null },
      data: { status: "withdrawn" },
    });
    if (count === 0) throw new AccountError(offerPanel.notPending);

    await transaction.publisherSubmissionEvent.create({
      data: {
        submissionId: id,
        actorId: member.userId,
        type: "decision_changed",
        title: "Yayınevi teklifi geri çekti",
        metadata: JSON.stringify({ from: "pending", origin: "publisher_offer", to: "withdrawn" }),
      },
    });
    const { authorId, work } = await transaction.publisherSubmission.findUniqueOrThrow({
      where: { id },
      select: { authorId: true, work: { select: { title: true } } },
    });
    await notifyAuthor(transaction, id, authorId, {
      title: "Yayın teklifi geri çekildi",
      message: `${member.publisher}, "${work.title}" eserin için gönderdiği teklifi geri çekti.`,
    });
  });
