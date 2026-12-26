import "server-only";

import { couponsPage } from "@/content/commerce";
import { AccountError } from "@/server/account/error";
import { db, isDuplicate } from "@/server/db";

import { hasEnded, type CouponTerms } from "./coupon-terms";

export type NewCoupon = CouponTerms & { workId: string };

const ownCoupon = (authorId: string) => ({ owner: "author", authorId }) as const;
const paidWork = (authorId: string) =>
  ({ authorId, status: { not: "archived" }, saleConfiguration: { is: { saleModel: "paid" } } }) as const;

export const getPaidWorks = (authorId: string) =>
  db().work.findMany({ where: paidWork(authorId), orderBy: { updatedAt: "desc" }, select: { id: true, title: true } });

export async function getCoupons(authorId: string) {
  const coupons = await db().coupon.findMany({
    where: ownCoupon(authorId),
    orderBy: { createdAt: "desc" },
    include: { workScopes: { select: { work: { select: { title: true } } } } },
  });
  return coupons.map(({ workScopes, ...coupon }) => ({
    id: coupon.id,
    code: coupon.code,
    work: workScopes.at(0)?.work.title ?? null,
    isActive: coupon.status === "active" && !hasEnded(coupon.endsAt),
    hasEnded: hasEnded(coupon.endsAt),
    discountType: coupon.discountType,
    discountValue: Number(coupon.discountValue),
    usageCount: coupon.usageCount,
    usageLimit: coupon.totalUsageLimit,
    perUserLimit: coupon.perUserUsageLimit,
    startsAt: coupon.startsAt?.toISOString() ?? null,
    endsAt: coupon.endsAt?.toISOString() ?? null,
  }));
}

export async function createCoupon(authorId: string, { workId, ...coupon }: NewCoupon) {
  const { errors } = couponsPage;
  if ((await db().work.count({ where: { ...paidWork(authorId), id: workId } })) === 0) throw new AccountError(errors.work);
  try {
    await db().coupon.create({
      data: {
        ...coupon,
        ...ownCoupon(authorId),
        creatorId: authorId,
        scope: "selected_works",
        status: "active",
        workScopes: { create: { workId } },
      },
    });
  } catch (error) {
    if (isDuplicate(error)) throw new AccountError(errors.taken);
    throw error;
  }
}

export async function setCouponActive(authorId: string, id: string, isActive: boolean) {
  const { count } = await db().coupon.updateMany({
    where: { ...ownCoupon(authorId), id },
    data: { status: isActive ? "active" : "paused" },
  });
  if (count === 0) throw new AccountError(couponsPage.errors.notFound);
}
