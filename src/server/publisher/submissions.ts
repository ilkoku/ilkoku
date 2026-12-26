import "server-only";

import { submissionPage } from "@/content/publisher";
import type { Prisma, PublishingContract } from "@/generated/prisma/client";
import type { DeskFilters } from "@/lib/publisher/desk-filters";
import type { ContractTerms, DeskSubmission, SubmissionDetail, SubmissionEvent } from "@/lib/publisher/types";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { readSale, saleSelect } from "@/server/commerce/sale";
import { db, type Transaction } from "@/server/db";
import type { Decision } from "@/server/mail/publisher-letters";
import { authorName, visibleWork } from "@/server/reader/visible";
import { containing } from "@/server/search";

import { confirmMember, hasPermission, type Member } from "./access";
import { fileSelect, toFile } from "./files";

export const deskPageSize = 10;
const activityCount = 8;

/** Masada yazar başvuruları ve kabul edilen teklifler durur; yanıt bekleyenler tekliflerdedir. */
export const deskSubmissions = (publisherId: string) =>
  ({
    publisherId,
    archivedAt: null,
    OR: [{ origin: "author_submission" }, { origin: "publisher_offer", status: "accepted" }],
  }) satisfies Prisma.PublisherSubmissionWhereInput;

const nameSelect = { select: { displayName: true, fullName: true } } as const;

/** Tarih süzgeçleri İstanbul gününe göre başlar ve biter. */
const dayStart = (day: string) => new Date(`${day}T00:00:00+03:00`);
const dayEnd = (day: string) => new Date(`${day}T23:59:59.999+03:00`);

function filteredSubmissions({ arama, durum, tur, editor, sozlesme, plan, baslangic, bitis }: DeskFilters) {
  const conditions: Prisma.PublisherSubmissionWhereInput[] = [];
  if (arama) {
    conditions.push({
      OR: containing(arama).flatMap((text) => [
        { work: { is: { title: text } } },
        { author: { is: { OR: [{ displayName: text }, { fullName: text }] } } },
      ]),
    });
  }
  if (durum) conditions.push({ status: durum === "completed" ? { in: ["accepted", "rejected"] } : durum });
  if (tur) conditions.push({ work: { is: { genre: tur } } });
  if (editor) {
    const review = {
      none: "not_requested",
      active: { in: ["requested", "in_progress", "awaiting_second_editor", "second_in_progress"] },
      completed: "completed",
    } satisfies Record<typeof editor, Prisma.WorkWhereInput["editorReviewStatus"]>;
    conditions.push({ work: { is: { editorReviewStatus: review[editor] } } });
  }
  if (sozlesme) conditions.push({ contract: { is: sozlesme === "none" ? null : { status: sozlesme } } });
  if (plan === "none") conditions.push({ publicationPlan: { is: null } });
  else if (plan === "exists") conditions.push({ publicationPlan: { isNot: null } });
  else if (plan) conditions.push({ publicationPlan: { is: { status: plan } } });
  if (baslangic) conditions.push({ submittedAt: { gte: dayStart(baslangic) } });
  if (bitis) conditions.push({ submittedAt: { lte: dayEnd(bitis) } });
  return conditions;
}

const toEvent = ({ actor, createdAt, ...event }: EventRecord): SubmissionEvent => ({
  ...event,
  actor: actor && authorName(actor),
  createdAt: createdAt.toISOString(),
});
const eventSelect = { id: true, type: true, title: true, detail: true, createdAt: true, actor: nameSelect } as const;
type EventRecord = Prisma.PublisherSubmissionEventGetPayload<{ select: typeof eventSelect }>;

export async function getDeskCounts(publisherId: string) {
  const desk = deskSubmissions(publisherId);
  const count = (where: Prisma.PublisherSubmissionWhereInput) =>
    db().publisherSubmission.count({ where: { AND: [desk, where] } });

  return {
    pending: await count({ status: "pending" }),
    reviewing: await count({ status: "reviewing" }),
    accepted: await count({ status: "accepted" }),
    offered: await db().publisherSubmission.count({
      where: { publisherId, origin: "publisher_offer", status: "pending", archivedAt: null },
    }),
    withoutContract: await count({ status: "accepted", contract: { is: null } }),
    planned: await count({ publicationPlan: { isNot: null } }),
  };
}

export async function getDesk({ publisherId, userId }: Member, filters: DeskFilters) {
  const desk = deskSubmissions(publisherId);
  const where = { AND: [desk, ...filteredSubmissions(filters)] };
  const total = await db().publisherSubmission.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / deskPageSize));
  const page = Math.min(filters.sayfa, pageCount);

  const submissions = await db().publisherSubmission.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    skip: (page - 1) * deskPageSize,
    take: deskPageSize,
    include: {
      author: nameSelect,
      contract: { select: { status: true } },
      publicationPlan: { select: { status: true } },
      work: { select: { title: true, genre: true, editorReviewStatus: true, ...saleSelect(userId) } },
    },
  });
  const events = await db().publisherSubmissionEvent.findMany({
    where: { submission: { is: desk } },
    orderBy: { createdAt: "desc" },
    take: activityCount,
    select: eventSelect,
  });
  const works = await db().work.findMany({
    where: { genre: { not: null }, publisherSubmissions: { some: desk } },
    distinct: ["genre"],
    orderBy: { genre: "asc" },
    select: { genre: true },
  });

  return {
    total,
    page,
    pageCount,
    genres: works.flatMap(({ genre }) => genre ?? []),
    events: events.map(toEvent),
    items: submissions.map(
      ({ id, status, coverLetter, work, author, contract, publicationPlan, submittedAt, updatedAt }): DeskSubmission => ({
        id,
        status,
        coverLetter,
        title: work.title,
        author: authorName(author),
        genre: work.genre,
        review: work.editorReviewStatus,
        saleLabel: readSale(work).label,
        contract: contract?.status ?? null,
        plan: publicationPlan?.status ?? null,
        submittedAt: submittedAt.toISOString(),
        updatedAt: updatedAt.toISOString(),
      }),
    ),
  };
}

const toTerms = (contract: PublishingContract): ContractTerms => ({
  royalty: contract.royaltyPercentage.toNumber(),
  advance: contract.advanceAmount?.toNumber() ?? null,
  months: contract.rightsPeriodMonths,
  territory: contract.territory,
  notes: contract.notes,
});

export async function getSubmission(member: Member, id: string): Promise<SubmissionDetail | null> {
  const submission = await db().publisherSubmission.findFirst({
    where: { publisherId: member.publisherId, archivedAt: null, id },
    include: {
      author: { select: { displayName: true, fullName: true, email: true } },
      contract: true,
      publicationPlan: true,
      events: { orderBy: { createdAt: "desc" }, select: eventSelect },
      files: { where: { archivedAt: null }, orderBy: { createdAt: "desc" }, select: fileSelect },
      work: {
        select: {
          id: true,
          slug: true,
          title: true,
          description: true,
          genre: true,
          editorReviewStatus: true,
          _count: { select: { chapters: { where: { archivedAt: null } } } },
          editorFeedback: {
            where: { archivedAt: null, isProfessionalReview: true, reportStatus: "completed" },
            orderBy: { createdAt: "asc" },
            select: {
              id: true,
              title: true,
              category: true,
              content: true,
              editor: nameSelect,
              assignment: { select: { stage: true } },
            },
          },
        },
      },
    },
  });
  if (!submission) return null;

  const { work, author, contract, publicationPlan, coverLetter } = submission;
  const events = submission.events.map(toEvent);
  if (submission.origin === "author_submission") {
    events.push({
      id: "submitted",
      type: "submitted",
      title: submissionPage.timeline.sent,
      detail: coverLetter,
      actor: authorName(author),
      createdAt: submission.submittedAt.toISOString(),
    });
  }

  return {
    id: submission.id,
    origin: submission.origin,
    status: submission.status,
    coverLetter,
    note: submission.publisherNote,
    submittedAt: submission.submittedAt.toISOString(),
    updatedAt: submission.updatedAt.toISOString(),
    author: {
      name: authorName(author),
      email: submission.origin === "author_submission" || submission.status === "accepted" ? author.email : null,
    },
    work: {
      id: work.id,
      slug: work.slug,
      title: work.title,
      description: work.description,
      genre: work.genre,
      review: work.editorReviewStatus,
      chapterCount: work._count.chapters,
      isOpen: (await db().work.count({ where: { AND: [visibleWork(true), { id: work.id }] } })) > 0,
    },
    contract: contract && {
      status: contract.status,
      version: contract.version,
      terms: contract.status === "draft" ? null : toTerms(contract),
    },
    plan: publicationPlan,
    events: events.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)),
    reports: hasPermission(member, "view_authorized_content")
      ? work.editorFeedback.map(({ assignment, editor, ...report }) => ({
          ...report,
          stage: assignment?.stage === "second" ? 2 : 1,
          editor: authorName(editor),
        }))
      : null,
    files: hasPermission(member, "view_files") ? submission.files.map((file) => toFile(file, work.title, member)) : null,
  };
}

/** Başvuruyu, işlem bitene dek başkası değiştiremesin diye kilitleyip okur. */
export async function lockSubmission(transaction: Transaction, { publisherId }: Member, id: string, message: string) {
  await transaction.$queryRaw`SELECT id FROM PublisherSubmission WHERE id = ${id} FOR UPDATE`;
  const submission = await transaction.publisherSubmission.findFirst({
    where: { ...deskSubmissions(publisherId), id },
    include: { author: { select: { id: true, email: true, fullName: true } }, work: { select: { id: true, title: true } } },
  });
  if (!submission || submission.status === "withdrawn") throw new AccountError(message);
  return submission;
}

const decisionTexts = {
  reviewing: { type: "review_started", event: "Başvuru incelemeye alındı", notice: "Başvurunuz inceleniyor" },
  accepted: { type: "decision_changed", event: "Başvuru kabul edildi", notice: "Başvurunuz kabul edildi" },
  rejected: { type: "decision_changed", event: "Başvuru reddedildi", notice: "Başvurunuz sonuçlandı" },
} as const;

/** Yayınevinin kararı. Kabul ve ret kesindir; yazarın kabul ettiği teklifte karar yayınevine ait değildir. */
export const decide = (member: Member, id: string, decision: Decision, note: string | null) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "decide_submission");
    const texts = submissionPage.decision;
    const submission = await lockSubmission(transaction, member, id, texts.unavailable);
    const { status: from, author, work } = submission;
    if (submission.origin === "publisher_offer" || from === "accepted" || from === "rejected" || from === decision) {
      throw new AccountError(texts.final);
    }

    const { type, event, notice } = decisionTexts[decision];
    await transaction.publisherSubmission.update({ where: { id }, data: { status: decision, publisherNote: note } });
    await transaction.publisherSubmissionEvent.create({
      data: {
        submissionId: id,
        actorId: member.userId,
        type,
        title: event,
        detail: note,
        metadata: JSON.stringify({ from, to: decision }),
      },
    });
    await audit(transaction, {
      action: "work_status_changed",
      userId: member.userId,
      entity: { type: "Work", id: work.id },
      details: {
        source: "publisher_submission_decision_updated",
        publisherId: member.publisherId,
        publisherSubmissionId: id,
        from,
        to: decision,
      },
    });
    await notifyAuthor(transaction, id, author.id, {
      title: notice,
      message: `${work.title} eserinin yayınevi başvuru durumu güncellendi.`,
    });
    return { recipient: author, work: work.title };
  });

export const notifyAuthor = (
  transaction: Transaction,
  submissionId: string,
  userId: string,
  texts: { title: string; message: string },
) =>
  transaction.notification.create({
    data: { ...texts, userId, type: "system", relatedEntityType: "publisher_submission", relatedEntityId: submissionId },
  });

export const addNote = (member: Member, id: string, note: string) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "add_internal_note");
    const { status, work } = await lockSubmission(transaction, member, id, submissionPage.decision.unavailable);
    await transaction.publisherSubmissionEvent.create({
      data: {
        submissionId: id,
        actorId: member.userId,
        type: "internal_note",
        title: "Yayınevi iç notu eklendi",
        detail: note,
      },
    });
    await audit(transaction, {
      action: "work_status_changed",
      userId: member.userId,
      entity: { type: "Work", id: work.id },
      details: {
        source: "publisher_submission_internal_note_added",
        publisherId: member.publisherId,
        publisherSubmissionId: id,
        noteLength: note.length,
        status,
      },
    });
  });
