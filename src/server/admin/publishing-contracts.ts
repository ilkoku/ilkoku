import "server-only";

import { publishingNews, publishingPage as page, type publishingFilters } from "@/content/admin/legal";
import type { Prisma } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";
import { publishingContractLetter } from "@/server/mail/contract-letters";
import { sendLetter } from "@/server/mail/letter";
import { notifyPublisher } from "@/server/publisher/notify";
import { notifyAuthor } from "@/server/publisher/submissions";
import { authorName } from "@/server/reader/visible";
import { containing } from "@/server/search";

import { asAdmin, type AdminWork } from "./access";
import { paginate } from "./paging";
import { matchesPerson } from "./people";

const pageSize = 25;

/** Yazar ile yayınevinin anlaştığı, süren süreçler. */
const agreed = { status: "accepted", archivedAt: null } satisfies Prisma.PublisherSubmissionWhereInput;

const stages = {
  none: { contract: { is: null } },
  draft: { contract: { is: { status: "draft" } } },
  sent: { contract: { is: { status: "sent" } } },
  accepted: { contract: { is: { status: "accepted" } } },
  rejected: { contract: { is: { status: "rejected" } } },
} satisfies Record<string, Prisma.PublisherSubmissionWhereInput>;

/** Yönetimin sözleşme hazırlamasını bekleyen süreçler; reddedilen koşullar da yeniden hazırlanır. */
const waitsContract = {
  ...agreed,
  OR: [stages.none, stages.draft, stages.rejected],
} satisfies Prisma.PublisherSubmissionWhereInput;

export const countWaitingContracts = () => db().publisherSubmission.count({ where: waitsContract });
export const countSentContracts = () => db().publisherSubmission.count({ where: { ...agreed, ...stages.sent } });

const partySelect = {
  work: { select: { id: true, title: true } },
  author: { select: { id: true, displayName: true, fullName: true, email: true, publicId: true } },
  publisher: { select: { companyName: true } },
} satisfies Prisma.PublisherSubmissionSelect;

export async function getPublishingList({ arama, durum }: FilterValues<typeof publishingFilters>, page: number) {
  const where: Prisma.PublisherSubmissionWhereInput = {
    ...agreed,
    ...(durum ? stages[durum] : {}),
    OR: arama
      ? [
          ...containing(arama).flatMap((text) => [
            { work: { is: { title: text } } },
            { publisher: { is: { companyName: text } } },
          ]),
          { author: { is: matchesPerson(arama) } },
        ]
      : undefined,
  };
  return paginate(
    page,
    pageSize,
    () => db().publisherSubmission.count({ where }),
    (slice) =>
      db().publisherSubmission.findMany({
        where,
        orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
        ...slice,
        select: {
          id: true,
          origin: true,
          updatedAt: true,
          contract: { select: { status: true, version: true, updatedAt: true } },
          ...partySelect,
        },
      }),
  );
}

export async function getPublishingProcess(id: string) {
  const submission = await db().publisherSubmission.findFirst({
    where: { ...agreed, id },
    include: {
      ...partySelect,
      contract: true,
      events: {
        // Yayınevinin iç notları yalnız kendi ekibine görünür.
        where: { type: { not: "internal_note" } },
        orderBy: { createdAt: "desc" },
        include: { actor: { select: { displayName: true, fullName: true } } },
      },
    },
  });
  if (!submission) return null;
  const { events, ...process } = submission;
  return {
    ...process,
    events: events.map(({ actor, ...event }) => ({ ...event, actor: actor && authorName(actor) })),
  };
}

export type PublishingTerms = {
  royaltyPercentage: number;
  advanceAmount: number | null;
  rightsPeriodMonths: number;
  territory: string;
  notes: string | null;
};

/** Süreci kilitler; yöneticinin ekranındaki sözleşme sürümü eskidiyse işlem yapılmaz. */
async function lockProcess(transaction: Transaction, id: string, version: number | null) {
  await transaction.$queryRaw`SELECT id FROM PublisherSubmission WHERE id = ${id} FOR UPDATE`;
  const submission = await transaction.publisherSubmission.findFirst({
    where: { ...agreed, id },
    select: { id: true, publisherId: true, contract: true, ...partySelect },
  });
  if (!submission) throw new AccountError(page.errors.notFound);
  if ((submission.contract?.version ?? null) !== version) throw new AccountError(page.errors.changed);
  return submission;
}

type Process = Awaited<ReturnType<typeof lockProcess>>;

const record = async (
  { transaction, adminId }: Pick<AdminWork, "transaction" | "adminId">,
  { id, work }: Process,
  { title, ...event }: { title: string; detail: string | null; status: string; version: number },
) => {
  await transaction.publisherSubmissionEvent.create({
    data: {
      submissionId: id,
      actorId: adminId,
      type: "contract_requested",
      title,
      detail: event.detail,
      metadata: JSON.stringify({ to: event.status, version: event.version }),
    },
  });
  await audit(transaction, {
    action: "work_status_changed",
    userId: adminId,
    entity: { type: "Work", id: work.id },
    details: { source: "publishing_contract", publisherSubmissionId: id, to: event.status, version: event.version },
  });
};

/** Koşulları taslak olarak saklar; `send` ile aynı anda yazara gönderir. Reddedilen sözleşme yeni sürümle açılır. */
export async function savePublishingContract(
  id: string,
  seenVersion: number | null,
  terms: PublishingTerms,
  { send }: { send: boolean },
) {
  const { author, work } = await asAdmin(async ({ transaction, adminId }) => {
    const process = await lockProcess(transaction, id, seenVersion);
    const { contract, author, work } = process;
    if (contract?.status === "sent" || contract?.status === "accepted") throw new AccountError(page.errors.closed);

    const version = (contract?.version ?? 1) + (contract?.status === "rejected" ? 1 : 0);
    const saved = {
      ...terms,
      version,
      status: send ? ("sent" as const) : ("draft" as const),
      sentAt: send ? new Date() : null,
      acceptedAt: null,
      rejectedAt: null,
      createdById: adminId,
    };
    await transaction.publishingContract.upsert({
      where: { submissionId: id },
      create: { ...saved, submissionId: id },
      update: saved,
    });
    if (send) {
      const { sent, received } = publishingNews;
      await record({ transaction, adminId }, process, { title: sent.title, detail: null, status: "sent", version });
      await notifyAuthor(transaction, id, author.id, { title: received.title, message: received.message(work.title) });
      await notifyPublisher(transaction, process, { title: sent.title, message: sent.message(work.title) });
    }
    return process;
  });
  if (send) {
    await sendLetter({ email: author.email, fullName: authorName(author) }, publishingContractLetter({ id, work: work.title }));
  }
}

/** Yazar yanıt vermeden sözleşmeyi geri alır. Sürüm artar: yazarın açık sayfasındaki eski koşullar kabul edilemez. */
export const withdrawPublishingContract = (id: string, seenVersion: number) =>
  asAdmin(async ({ transaction, adminId }) => {
    const process = await lockProcess(transaction, id, seenVersion);
    if (process.contract?.status !== "sent") throw new AccountError(page.errors.changed);

    const version = seenVersion + 1;
    await transaction.publishingContract.update({
      where: { submissionId: id },
      data: { status: "draft", version, sentAt: null },
    });
    const { title, message } = publishingNews.withdrawn;
    await record({ transaction, adminId }, process, { title, detail: null, status: "draft", version });
    const texts = { title, message: message(process.work.title) };
    await notifyAuthor(transaction, id, process.author.id, texts);
    await notifyPublisher(transaction, process, texts);
  });
