import "server-only";

import { ratesPage, taxReviewPage, type writerFilters } from "@/content/admin/finance";
import type { AuthorTaxDocumentKind, AuthorTaxReviewDecision, Prisma } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import { defaultCommission } from "@/lib/commerce/money";
import { taxReviewAt } from "@/lib/commerce/tax-review";
import { AccountError } from "@/server/account/error";
import { latestRule, resolveRate } from "@/server/commerce/rates";
import { db, type Transaction } from "@/server/db";

import { asAdmin } from "./access";
import { paginate } from "./paging";
import { matchesPerson } from "./people";
import { personSelect } from "./sales";

const writer = { role: "writer", deletedAt: null } satisfies Prisma.UserWhereInput;
const newest = [{ createdAt: "desc" as const }, { id: "desc" as const }];

/** Komisyon ve vergi sayfalarında seçilecek yazarlar; geçerli oranları ve belge durumlarıyla. */
export async function getWriters({ arama }: FilterValues<typeof writerFilters>, page: number) {
  const where = { ...writer, ...matchesPerson(arama) };
  const now = new Date();
  const writers = await paginate(
    page,
    30,
    () => db().user.count({ where }),
    (slice) =>
      db().user.findMany({
        where,
        orderBy: [{ fullName: "asc" }, { id: "asc" }],
        ...slice,
        select: {
          id: true,
          publicId: true,
          displayName: true,
          fullName: true,
          email: true,
          commissionRulesAsWriter: { ...latestRule(), where: { workId: null } },
          taxReviewsAsWriter: { orderBy: { reviewedAt: "desc" }, take: 1 },
        },
      }),
  );
  return {
    ...writers,
    rows: writers.rows.map(({ commissionRulesAsWriter: [rule], taxReviewsAsWriter, ...row }) => ({
      ...row,
      rate: resolveRate(undefined, rule),
      taxReview: taxReviewAt(taxReviewsAsWriter, now),
    })),
  };
}

export async function getWriterRates(publicId: string) {
  const record = await db().user.findFirst({
    where: { ...writer, publicId },
    select: {
      id: true,
      publicId: true,
      displayName: true,
      fullName: true,
      status: true,
      commissionRulesAsWriter: {
        orderBy: newest,
        take: 30,
        include: { actor: personSelect, work: { select: { title: true } } },
      },
      works: {
        orderBy: { updatedAt: "desc" },
        take: 100,
        select: { id: true, title: true, publicId: true, commissionRateEvents: latestRule() },
      },
    },
  });
  if (!record) return null;
  const [authorRule] = await db().authorCommissionRateEvent.findMany({
    where: { authorId: record.id, workId: null },
    ...latestRule(),
  });
  const { works, commissionRulesAsWriter: history, ...person } = record;
  return {
    ...person,
    history,
    rate: resolveRate(undefined, authorRule),
    works: works.map(({ commissionRateEvents: [rule], ...work }) => ({ ...work, rate: resolveRate(rule, authorRule) })),
  };
}

async function requireActiveWriter(transaction: Transaction, id: string, message: string) {
  const count = await transaction.user.count({ where: { ...writer, id, status: "active", isBanned: false } });
  if (count === 0) throw new AccountError(message);
}

export type RateScope = { authorId: string; workId: string | null };

/** Yeni oran kararı ekler; `points` boşsa özel oran kalkar. Eski kararlar ve siparişler değişmez. */
export const recordRate = ({ authorId, workId }: RateScope, points: number | null) =>
  asAdmin(async ({ transaction, adminId }) => {
    const { errors } = ratesPage;
    await requireActiveWriter(transaction, authorId, errors.writer);
    if (workId && (await transaction.work.count({ where: { id: workId, authorId } })) === 0) {
      throw new AccountError(errors.work);
    }
    if (points === null) {
      const [rule] = await transaction.authorCommissionRateEvent.findMany({ where: { authorId, workId }, ...latestRule() });
      if (!rule?.active) throw new AccountError(errors.noRule);
    }
    await transaction.authorCommissionRateEvent.create({
      data: { authorId, workId, actorId: adminId, rateBps: points ?? defaultCommission, active: points !== null },
    });
  });

export async function getWriterTaxReview(publicId: string) {
  const record = await db().user.findFirst({
    where: { ...writer, publicId },
    select: {
      id: true,
      publicId: true,
      displayName: true,
      fullName: true,
      status: true,
      authorBillingProfile: { select: { invoiceStatus: true, billingName: true, updatedAt: true } },
      taxReviewsAsWriter: { orderBy: { reviewedAt: "desc" }, take: 50, include: { reviewer: personSelect } },
    },
  });
  return record && { ...record, current: taxReviewAt(record.taxReviewsAsWriter, new Date()) };
}

export type NewTaxReview = {
  documentKind: AuthorTaxDocumentKind;
  decision: AuthorTaxReviewDecision;
  evidenceReference: string | null;
  validUntil: Date | null;
};

export const recordTaxReview = (authorId: string, review: NewTaxReview) =>
  asAdmin(async ({ transaction, adminId }) => {
    await requireActiveWriter(transaction, authorId, taxReviewPage.errors.writer);
    await transaction.authorTaxReviewEvent.create({ data: { ...review, authorId, reviewerId: adminId } });
  });
