import "server-only";

import { sellerNews, sellersPage as page } from "@/content/admin/commerce";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { sha256 } from "@/server/account/token";
import { sellableWork, waitsSeller } from "@/server/commerce/seller";
import { db, type Transaction } from "@/server/db";
import type { Envelope } from "@/server/mail/editor-letters";
import { sellerLetter } from "@/server/mail/contract-letters";
import { isMinor } from "@/server/writer/minor";
import { authorName } from "@/server/reader/visible";

import { asAdmin } from "./access";

const { errors } = page;
const listLimit = 100;
const newest = { orderBy: { createdAt: "desc" }, take: listLimit } as const;

export async function getSellers() {
  const [parties, pendingRights, assignments, works, waiting] = await Promise.all([
    db().legalParty.findMany({ where: { verificationStatus: { in: ["pending", "verified"] } }, ...newest }),
    db().workSalesAuthorization.findMany({
      where: { status: "pending" },
      ...newest,
      include: { work: { select: { title: true } }, legalParty: { select: { legalName: true } } },
    }),
    db().workSellerAssignment.findMany({
      where: { status: "approved", currentKey: { not: null } },
      ...newest,
      include: {
        work: { select: { title: true, slug: true } },
        legalParty: { select: { legalName: true } },
        authorization: { select: { validUntil: true } },
      },
    }),
    db().work.findMany({
      where: sellableWork,
      orderBy: { title: "asc" },
      take: 500,
      select: { id: true, title: true, authorId: true, author: { select: { displayName: true, fullName: true } } },
    }),
    db().work.findMany({
      where: waitsSeller(new Date()),
      orderBy: { updatedAt: "asc" },
      take: listLimit,
      select: { id: true, title: true, author: { select: { displayName: true, fullName: true } } },
    }),
  ]);
  const verified = parties.filter(({ verificationStatus }) => verificationStatus === "verified");
  const authors = new Map(works.map(({ authorId, author }) => [authorId, authorName(author)]));

  return {
    waiting: waiting.map(({ author, ...work }) => ({ ...work, author: authorName(author) })),
    pendingParties: await Promise.all(
      parties
        .filter(({ verificationStatus }) => verificationStatus === "pending")
        .map(async (party) => ({
          ...party,
          isMinor: party.ownerUserId !== null && (await isMinor(party.ownerUserId)),
          /** Aynı numarayla kayıtlı başka bir yazarın adı. */
          sameNumber: parties.find(
            ({ taxIdentifier, ownerUserId }) => taxIdentifier === party.taxIdentifier && ownerUserId !== party.ownerUserId,
          )?.legalName,
        })),
    ),
    verifiedCount: verified.length,
    pendingRights,
    assignments,
    authors: [...authors].map(([value, label]) => ({ value, label })),
    /** Satıcı yalnız kendi eserine yetki alabildiği için eser ve satıcı birlikte seçilir. */
    pairs: works.flatMap(({ id, title, authorId }) =>
      verified
        .filter(({ ownerUserId }) => ownerUserId === authorId)
        .map((party) => ({ value: `${id}:${party.id}`, label: `${title} · ${party.legalName}` })),
    ),
  };
}

export type SellerDraft = {
  kind: "individual" | "organization";
  ownerUserId: string;
  legalName: string;
  taxIdentifier: string;
  taxOffice: string | null;
  legalAddress: string;
  contactEmail: string;
  contactPhone: string | null;
};

/** Onay zincirinin bir adımını denetim kaydına yazar. */
const record = (
  transaction: Transaction,
  userId: string,
  entity: { type: string; id: string },
  details: { source: string } & Record<string, string | null>,
) => audit(transaction, { action: "work_status_changed", userId, entity, details });

export const createSellerDraft = (draft: SellerDraft) =>
  asAdmin(async ({ transaction, adminId }) => {
    const author = await transaction.user.findFirst({
      where: { id: draft.ownerUserId, role: "writer", status: "active", isBanned: false, deletedAt: null },
      select: { id: true },
    });
    if (!author) throw new AccountError(errors.author);
    const { id } = await transaction.legalParty.create({ data: draft });
    await record(
      transaction,
      adminId,
      { type: "LegalParty", id },
      {
        source: "commerce_seller_draft_created",
        kind: draft.kind,
        ownerUserId: draft.ownerUserId,
      },
    );
  });

type Decision = Exclude<keyof typeof sellerNews, "identity">;
const recipient = { select: { id: true, email: true, fullName: true } } as const;

/** Kararı yazarın bildirimlerine bırakır; dönen mektup işlem bitince yollanır. */
async function tellAuthor(transaction: Transaction, workId: string, decision: Decision, reason?: string): Promise<Envelope> {
  const { title, author } = await transaction.work.findUniqueOrThrow({
    where: { id: workId },
    select: { title: true, author: recipient },
  });
  const news = sellerNews[decision];
  const message = news.message(title, reason);
  await transaction.notification.create({
    data: {
      userId: author.id,
      type: "system",
      title: news.title,
      message,
      relatedEntityType: "work",
      relatedEntityId: workId,
    },
  });
  return { to: author, letter: sellerLetter({ template: `seller_${decision}`, title: news.title, work: title, message }) };
}

/** Kimliği onaylanmayan kayıt eserden bağımsızdır; gerekçesi kaydın sahibine söylenir. */
async function tellOwner(transaction: Transaction, partyId: string, reason: string): Promise<Envelope | null> {
  const { ownerUser: owner } = await transaction.legalParty.findUniqueOrThrow({ where: { id: partyId }, select: { ownerUser: recipient } });
  if (!owner) return null;
  const { title, message: write } = sellerNews.identity;
  const message = write("", reason);
  await transaction.notification.create({ data: { userId: owner.id, type: "system", title, message } });
  return { to: owner, letter: sellerLetter({ template: "seller_identity", title, message }) };
}

export const rejectSeller = (id: string, reason: string) =>
  asAdmin(async ({ transaction, adminId }) => {
    const { count } = await transaction.legalParty.updateMany({
      where: { id, verificationStatus: "pending" },
      data: { verificationStatus: "rejected" },
    });
    if (count === 0) throw new AccountError(errors.identity);
    await record(transaction, adminId, { type: "LegalParty", id }, { source: "commerce_seller_identity_rejected", reason });
    return tellOwner(transaction, id, reason);
  });

export const rejectRights = (id: string, reason: string) =>
  asAdmin(async ({ transaction, adminId }) => {
    const rights = await transaction.workSalesAuthorization.findFirst({
      where: { id, status: "pending" },
      select: { workId: true },
    });
    if (!rights) throw new AccountError(errors.approval);
    await transaction.workSalesAuthorization.update({ where: { id }, data: { status: "rejected" } });
    await record(
      transaction,
      adminId,
      { type: "WorkSalesAuthorization", id },
      { source: "commerce_sales_authorization_rejected", reason },
    );
    return tellAuthor(transaction, rights.workId, "rejected", reason);
  });

type Review = { evidenceUrl: string; reviewNote: string };

export const verifySeller = (id: string, { evidenceUrl, reviewNote }: Review) =>
  asAdmin(async ({ transaction, adminId }) => {
    const party = await transaction.legalParty.findUnique({ where: { id }, select: { ownerUserId: true } });
    if (party?.ownerUserId && (await isMinor(party.ownerUserId, transaction))) throw new AccountError(errors.minor);
    // Eski platform kayıtları satıcı olarak doğrulanmaz.
    const { count } = await transaction.legalParty.updateMany({
      where: { id, verificationStatus: "pending", kind: { not: "platform" }, ownerUserId: { not: null } },
      data: { verificationStatus: "verified", verifiedAt: new Date(), verifiedById: adminId },
    });
    if (count === 0) throw new AccountError(errors.identity);
    await record(
      transaction,
      adminId,
      { type: "LegalParty", id },
      {
        source: "commerce_seller_identity_verified",
        evidenceUrl,
        reviewNote,
      },
    );
  });

type RightsDraft = {
  workId: string;
  legalPartyId: string;
  evidenceUrl: string;
  document: string;
  validUntil: Date | null;
};

export const createRightsDraft = ({ workId, legalPartyId, evidenceUrl, document, validUntil }: RightsDraft) =>
  asAdmin(async ({ transaction, adminId }) => {
    const work = await transaction.work.findFirst({ where: { ...sellableWork, id: workId }, select: { authorId: true } });
    const party = work
      ? await transaction.legalParty.count({
          where: { id: legalPartyId, verificationStatus: "verified", ownerUserId: work.authorId },
        })
      : 0;
    if (!work || party === 0) throw new AccountError(errors.rights);
    if (await isMinor(work.authorId, transaction)) throw new AccountError(errors.minor);

    const latest = await transaction.workSalesAuthorization.aggregate({
      where: { workId, legalPartyId },
      _max: { version: true },
    });
    const documentHash = sha256(document);
    const { id } = await transaction.workSalesAuthorization.create({
      data: {
        workId,
        legalPartyId,
        version: (latest._max.version ?? 0) + 1,
        rightsScope: { right: "digital_read_access", territory: "TR", evidenceUrl },
        documentHash,
        validFrom: new Date(),
        validUntil,
      },
    });
    await record(
      transaction,
      adminId,
      { type: "WorkSalesAuthorization", id },
      {
        source: "commerce_sales_rights_draft_created",
        workId,
        legalPartyId,
        evidenceUrl,
        documentHash,
      },
    );
  });

/** Yetkiyi onaylar ve yazarı eserin satıcısı yapar; önceki satıcının yetkisi aynı anda kapanır. */
export const approveRights = (id: string, reviewNote: string) =>
  asAdmin(async ({ transaction, adminId }) => {
    const now = new Date();
    const rights = await transaction.workSalesAuthorization.findFirst({
      where: {
        id,
        status: "pending",
        revokedAt: null,
        documentHash: { not: null },
        OR: [{ validUntil: null }, { validUntil: { gt: now } }],
        legalParty: { is: { verificationStatus: "verified" } },
        work: { is: sellableWork },
      },
      include: { work: { select: { authorId: true } }, legalParty: { select: { ownerUserId: true } } },
    });
    if (!rights || rights.legalParty.ownerUserId !== rights.work.authorId) throw new AccountError(errors.approval);
    if (await isMinor(rights.work.authorId, transaction)) throw new AccountError(errors.minor);

    const { workId, legalPartyId, documentHash } = rights;
    await transaction.workSellerAssignment.updateMany({
      where: { workId, currentKey: workId },
      data: { currentKey: null, status: "revoked", revokedAt: now },
    });
    await transaction.workSalesAuthorization.update({
      where: { id },
      data: { status: "verified", verifiedById: adminId, verifiedAt: now },
    });
    const latest = await transaction.workSellerAssignment.aggregate({ where: { workId }, _max: { version: true } });
    const assignment = await transaction.workSellerAssignment.create({
      data: {
        workId,
        legalPartyId,
        authorizationId: id,
        version: (latest._max.version ?? 0) + 1,
        currentKey: workId,
        mode: "third_party",
        status: "approved",
        approvedById: adminId,
        approvedAt: now,
      },
    });
    await record(
      transaction,
      adminId,
      { type: "WorkSellerAssignment", id: assignment.id },
      {
        source: "commerce_sales_authorization_approved",
        workId,
        legalPartyId,
        authorizationId: id,
        reviewNote,
        documentHash,
      },
    );
    return tellAuthor(transaction, workId, "approved");
  });

export const revokeSeller = (id: string, reason: string) =>
  asAdmin(async ({ transaction, adminId }) => {
    const { count } = await transaction.workSellerAssignment.updateMany({
      where: { id, status: "approved", currentKey: { not: null } },
      data: { status: "revoked", currentKey: null, revokedAt: new Date() },
    });
    if (count === 0) throw new AccountError(errors.revoked);
    const { workId } = await transaction.workSellerAssignment.findUniqueOrThrow({ where: { id }, select: { workId: true } });
    await record(
      transaction,
      adminId,
      { type: "WorkSellerAssignment", id },
      {
        source: "commerce_seller_assignment_revoked",
        reason,
      },
    );
    return tellAuthor(transaction, workId, "revoked", reason);
  });
