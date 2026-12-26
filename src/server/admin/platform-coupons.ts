import "server-only";

import { platformCouponsPage as page } from "@/content/admin/commerce";
import { couponsPage } from "@/content/commerce";
import type { CouponScope, Prisma } from "@/generated/prisma/client";
import { AccountError } from "@/server/account/error";
import { hasEnded, type CouponTerms } from "@/server/commerce/coupon-terms";
import { db, isDuplicate, type Transaction } from "@/server/db";
import { authorName } from "@/server/reader/visible";

import { asAdmin } from "./access";

const names = { select: { displayName: true, fullName: true } } as const;
const platformCoupon = { owner: "platform" } as const;

const paidWork = {
  isActive: true,
  status: { not: "archived" },
  saleConfiguration: { is: { saleModel: "paid" } },
} satisfies Prisma.WorkWhereInput;
const activeWriter = { role: "writer", status: "active", isBanned: false, deletedAt: null } satisfies Prisma.UserWhereInput;

/** Kampanyanın bağlanabileceği eserler ve yazarlar. */
export async function getCouponTargets() {
  const [works, writers] = await Promise.all([
    db().work.findMany({
      where: paidWork,
      orderBy: { title: "asc" },
      take: 500,
      select: { id: true, title: true, author: names },
    }),
    db().user.findMany({
      where: activeWriter,
      orderBy: { fullName: "asc" },
      take: 500,
      select: { id: true, ...names.select },
    }),
  ]);
  return {
    works: works.map(({ id, title, author }) => ({ value: id, label: `${title} — ${authorName(author)}` })),
    writers: writers.map(({ id, ...writer }) => ({ value: id, label: authorName(writer) })),
  };
}

export async function getPlatformCoupons() {
  const coupons = await db().coupon.findMany({
    where: platformCoupon,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      workScopes: { select: { work: { select: { title: true } } } },
      authorScopes: { select: { author: names } },
    },
  });
  return coupons.map(({ workScopes, authorScopes, ...coupon }) => ({
    ...coupon,
    hasEnded: hasEnded(coupon.endsAt),
    targets: [...workScopes.map(({ work }) => work.title), ...authorScopes.map(({ author }) => authorName(author))],
  }));
}

export type CouponTarget = { scope: CouponScope; workIds: string[]; authorIds: string[] };

/** Kuponun bağlanacağı kayıtlar; formda seçilip bu arada uygunluğunu yitiren kayıt kabul edilmez. */
async function readScopes(transaction: Transaction, { scope, workIds, authorIds }: CouponTarget) {
  if (scope === "selected_works") {
    const count = await transaction.work.count({ where: { ...paidWork, id: { in: workIds } } });
    if (count === 0 || count !== workIds.length) throw new AccountError(page.errors.works);
    return { workScopes: { create: workIds.map((workId) => ({ workId })) } };
  }
  if (scope === "selected_authors") {
    const count = await transaction.user.count({ where: { ...activeWriter, id: { in: authorIds } } });
    if (count === 0 || count !== authorIds.length) throw new AccountError(page.errors.authors);
    return { authorScopes: { create: authorIds.map((authorId) => ({ authorId })) } };
  }
  return {};
}

export async function createPlatformCoupon(terms: CouponTerms, target: CouponTarget) {
  try {
    await asAdmin(async ({ transaction, adminId }) => {
      const scopes = await readScopes(transaction, target);
      await transaction.coupon.create({
        data: { ...terms, ...platformCoupon, ...scopes, creatorId: adminId, scope: target.scope, status: "active" },
      });
    });
  } catch (error) {
    if (isDuplicate(error)) throw new AccountError(couponsPage.errors.taken);
    throw error;
  }
}

export const setPlatformCouponActive = (id: string, isActive: boolean) =>
  asAdmin(async ({ transaction }) => {
    const { count } = await transaction.coupon.updateMany({
      where: { ...platformCoupon, id },
      data: { status: isActive ? "active" : "paused" },
    });
    if (count === 0) throw new AccountError(couponsPage.errors.notFound);
  });
