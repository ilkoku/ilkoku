import "server-only";

import { hasPublisherPermission } from "@/features/publisher-workspace/permissions";
import {
  sendPublisherOfferDecisionEmail,
  sendWriterPublisherOfferEmail,
} from "@/lib/email/writer-engagement-emails";
import { prisma } from "@/lib/prisma";

/*
 * Yayınevi teklif yolu.
 *
 * Yazar yayınevine başvuramaz; yalnız yayınevi, keşifte bulduğu yayımlanmış
 * bir esere teklif gönderir. Teklif bir PublisherSubmission kaydıdır
 * (origin = publisher_offer):
 *   pending   → yazarın kararını bekliyor
 *   accepted  → yazar kabul etti; sözleşme/yayın planı adımları açılır
 *   rejected  → yazar reddetti
 *   withdrawn → yayınevi geri çekti
 * Pending bir teklifte karar yalnız yazarındır.
 */

export const OFFER_MESSAGE_MIN = 20;
export const OFFER_MESSAGE_MAX = 4000;

const openStatuses = ["pending", "reviewing", "accepted"] as const;

const offerableWorkWhere = {
  archivedAt: null,
  publishedAt: { not: null },
  status: "published" as const,
  visibility: "public" as const,
};

/** Yazma yetkisi olan gerçek yayınevi üyeliği (admin rol görünümü hariç). */
async function writableMembership(userId: string) {
  const membership = await prisma.publisherMembership.findFirst({
    where: {
      active: true,
      userId,
      user: { is: { deletedAt: null, isBanned: false, status: "active" } },
      publisher: { is: { active: true, archivedAt: null, verified: true } },
    },
    select: {
      permissionOverrides: true,
      publisher: { select: { companyName: true, id: true } },
      role: true,
    },
  });

  if (
    !membership ||
    !hasPublisherPermission(
      membership.role,
      "decide_submission",
      membership.permissionOverrides,
    )
  ) {
    return null;
  }

  return membership;
}

export async function canSendPublisherOffer(userId: string) {
  return Boolean(await writableMembership(userId));
}

export async function getPublisherOfferForWork(userId: string, workId: string) {
  const membership = await writableMembership(userId);
  if (!membership) return null;

  return prisma.publisherSubmission.findFirst({
    where: {
      archivedAt: null,
      origin: "publisher_offer",
      publisherId: membership.publisher.id,
      workId,
    },
    orderBy: { submittedAt: "desc" },
    select: { id: true, status: true, submittedAt: true },
  });
}

export type SendOfferResult =
  | { status: "sent"; submissionId: string }
  | { status: "forbidden" | "work_not_found" | "already_open" | "invalid_message" };

export async function sendPublisherOffer(input: {
  message: string;
  userId: string;
  workId: string;
}): Promise<SendOfferResult> {
  const message = input.message.trim();

  if (message.length < OFFER_MESSAGE_MIN || message.length > OFFER_MESSAGE_MAX) {
    return { status: "invalid_message" };
  }

  const membership = await writableMembership(input.userId);
  if (!membership) return { status: "forbidden" };

  return prisma.$transaction(async (transaction) => {
    // Aynı eser için iki eşzamanlı teklif oluşmasın.
    const locked = await transaction.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM Work WHERE id = ${input.workId} LIMIT 1 FOR UPDATE
    `;
    if (!locked[0]) return { status: "work_not_found" as const };

    const work = await transaction.work.findFirst({
      where: {
        ...offerableWorkWhere,
        id: input.workId,
        author: { is: { deletedAt: null, role: "writer", status: "active" } },
      },
      select: { authorId: true, id: true, title: true },
    });

    if (!work) return { status: "work_not_found" as const };

    const open = await transaction.publisherSubmission.findFirst({
      where: {
        archivedAt: null,
        publisherId: membership.publisher.id,
        status: { in: [...openStatuses] },
        workId: work.id,
      },
      select: { id: true },
    });

    if (open) return { status: "already_open" as const };

    const offer = await transaction.publisherSubmission.create({
      data: {
        authorId: work.authorId,
        coverLetter: message,
        origin: "publisher_offer",
        publisherId: membership.publisher.id,
        status: "pending",
        workId: work.id,
      },
      select: { id: true },
    });

    await transaction.publisherSubmissionEvent.create({
      data: {
        actorId: input.userId,
        detail: message,
        metadata: JSON.stringify({ origin: "publisher_offer", to: "pending" }),
        submissionId: offer.id,
        title: "Yayınevi teklif gönderdi",
        type: "submitted",
      },
    });

    await transaction.notification.create({
      data: {
        message: `${membership.publisher.companyName}, "${work.title}" eserin için yayın teklifi gönderdi.`,
        relatedEntityId: offer.id,
        relatedEntityType: "publisher_submission",
        title: "Yeni yayınevi teklifi",
        type: "system",
        userId: work.authorId,
      },
    });

    return { status: "sent" as const, submissionId: offer.id };
  });
}

export async function withdrawPublisherOffer(input: {
  submissionId: string;
  userId: string;
}) {
  const membership = await writableMembership(input.userId);
  if (!membership) return { status: "forbidden" as const };

  return prisma.$transaction(async (transaction) => {
    const updated = await transaction.publisherSubmission.updateMany({
      where: {
        archivedAt: null,
        id: input.submissionId,
        origin: "publisher_offer",
        publisherId: membership.publisher.id,
        status: "pending",
      },
      data: { status: "withdrawn" },
    });

    if (updated.count !== 1) return { status: "not_pending" as const };

    await transaction.publisherSubmissionEvent.create({
      data: {
        actorId: input.userId,
        metadata: JSON.stringify({ from: "pending", origin: "publisher_offer", to: "withdrawn" }),
        submissionId: input.submissionId,
        title: "Yayınevi teklifi geri çekti",
        type: "decision_changed",
      },
    });

    return { status: "withdrawn" as const };
  });
}

export async function respondToPublisherOffer(input: {
  authorId: string;
  decision: "accepted" | "rejected";
  submissionId: string;
}) {
  return prisma.$transaction(async (transaction) => {
    const offer = await transaction.publisherSubmission.findFirst({
      where: {
        archivedAt: null,
        authorId: input.authorId,
        id: input.submissionId,
        origin: "publisher_offer",
        status: "pending",
      },
      select: {
        publisher: {
          select: {
            members: {
              where: { active: true },
              select: { userId: true },
              take: 50,
            },
          },
        },
        work: { select: { title: true } },
      },
    });

    if (!offer) return { status: "not_pending" as const };

    const updated = await transaction.publisherSubmission.updateMany({
      where: {
        authorId: input.authorId,
        id: input.submissionId,
        origin: "publisher_offer",
        status: "pending",
      },
      data: { status: input.decision },
    });

    if (updated.count !== 1) return { status: "not_pending" as const };

    await transaction.publisherSubmissionEvent.create({
      data: {
        actorId: input.authorId,
        metadata: JSON.stringify({ from: "pending", origin: "publisher_offer", to: input.decision }),
        submissionId: input.submissionId,
        title:
          input.decision === "accepted"
            ? "Yazar teklifi kabul etti"
            : "Yazar teklifi reddetti",
        type: "decision_changed",
      },
    });

    const recipients = offer.publisher.members.map((member) => member.userId);

    if (recipients.length) {
      await transaction.notification.createMany({
        data: recipients.map((userId) => ({
          message:
            input.decision === "accepted"
              ? `"${offer.work.title}" eserinin yazarı teklifinizi kabul etti. Sözleşme ve yayın planı adımlarına geçebilirsiniz.`
              : `"${offer.work.title}" eserinin yazarı teklifinizi reddetti.`,
          relatedEntityId: input.submissionId,
          relatedEntityType: "publisher_submission",
          title:
            input.decision === "accepted"
              ? "Teklifiniz kabul edildi"
              : "Teklifiniz reddedildi",
          type: "system" as const,
          userId,
        })),
      });
    }

    return { status: input.decision };
  });
}

function emailErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "UNKNOWN_ERROR";
}

function personName(user: {
  displayName: string | null;
  fullName: string;
  username: string | null;
}) {
  return user.displayName ?? user.username ?? user.fullName;
}

const emailRecipientSelect = {
  displayName: true,
  email: true,
  emailVerified: true,
  fullName: true,
  status: true,
  username: true,
} as const;

/**
 * E-posta, teklif kaydedildikten sonra gönderilir; başarısız olursa teklif ve
 * uygulama içi bildirim yine geçerlidir.
 */
export async function emailWriterAboutPublisherOffer(submissionId: string) {
  try {
    const offer = await prisma.publisherSubmission.findFirst({
      where: { id: submissionId, origin: "publisher_offer" },
      select: {
        author: { select: emailRecipientSelect },
        publisher: { select: { companyName: true } },
        work: { select: { title: true } },
      },
    });

    if (!offer?.author.emailVerified || offer.author.status !== "active") return;

    await sendWriterPublisherOfferEmail({
      email: offer.author.email,
      publisherName: offer.publisher.companyName,
      submissionId,
      workTitle: offer.work.title,
      writerName: personName(offer.author),
    });
  } catch (error) {
    console.error("PUBLISHER_OFFER_EMAIL_FAILED", {
      error: emailErrorMessage(error),
      submissionId,
    });
  }
}

/** Kararı, teklifi gönderen yayınevi üyesine e-postayla bildirir. */
export async function emailPublisherAboutOfferDecision(input: {
  decision: "accepted" | "rejected";
  submissionId: string;
}) {
  try {
    const sentEvent = await prisma.publisherSubmissionEvent.findFirst({
      where: { submissionId: input.submissionId, type: "submitted" },
      orderBy: { createdAt: "asc" },
      select: {
        actor: { select: emailRecipientSelect },
        submission: { select: { work: { select: { title: true } } } },
      },
    });
    const sender = sentEvent?.actor;

    if (!sentEvent || !sender?.emailVerified || sender.status !== "active") return;

    await sendPublisherOfferDecisionEmail({
      decision: input.decision,
      email: sender.email,
      fullName: personName(sender),
      submissionId: input.submissionId,
      workTitle: sentEvent.submission.work.title,
    });
  } catch (error) {
    console.error("PUBLISHER_OFFER_DECISION_EMAIL_FAILED", {
      error: emailErrorMessage(error),
      submissionId: input.submissionId,
    });
  }
}

export async function listWriterPublisherOffers(authorId: string) {
  return prisma.publisherSubmission.findMany({
    where: {
      archivedAt: null,
      authorId,
      origin: "publisher_offer",
      status: { in: ["pending", "rejected", "withdrawn"] },
    },
    orderBy: { submittedAt: "desc" },
    select: {
      coverLetter: true,
      id: true,
      publisher: { select: { companyName: true, slug: true, verified: true } },
      status: true,
      submittedAt: true,
      work: { select: { id: true, slug: true, title: true } },
    },
    take: 50,
  });
}
