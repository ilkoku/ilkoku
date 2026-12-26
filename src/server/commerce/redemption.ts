import "server-only";

import type { CouponOwner, Prisma } from "@/generated/prisma/client";
import type { Discount } from "@/lib/commerce/quote";
import type { Transaction } from "@/server/db";

import type { Offer } from "./offer";

const scopeOf = ({ id, authorId }: Pick<Offer, "id" | "authorId">): Prisma.CouponWhereInput[] => [
  { owner: "author", authorId, workScopes: { some: { workId: id } } },
  { owner: "platform", scope: "all_paid_works" },
  { owner: "platform", scope: "selected_works", workScopes: { some: { workId: id } } },
  { owner: "platform", scope: "selected_authors", authorScopes: { some: { authorId } } },
];

export type CouponRequest = { code: string; owner?: CouponOwner };

/** Okurun bu eserde kullanabileceği kupon. Ödemesi süren siparişlerin ayırdığı kullanımlar da sınıra sayılır. */
export async function findCoupon(
  database: Transaction,
  offer: Offer,
  readerId: string,
  { code, owner }: CouponRequest,
): Promise<(Discount & { id: string; code: string }) | null> {
  const now = new Date();
  const coupon = await database.coupon.findFirst({
    where: {
      code: code.trim().toUpperCase(),
      owner,
      status: "active",
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
        { OR: scopeOf(offer) },
      ],
    },
  });
  if (!coupon) return null;

  const { id: couponId, totalUsageLimit, perUserUsageLimit, usageCount } = coupon;
  const reserved = await database.couponRedemption.count({ where: { couponId, status: "reserved" } });
  const own = await database.couponRedemption.count({
    where: { couponId, readerId, status: { in: ["reserved", "used"] } },
  });
  if (own >= perUserUsageLimit || (totalUsageLimit !== null && usageCount + reserved >= totalUsageLimit)) return null;

  return {
    id: couponId,
    code: coupon.code,
    owner: coupon.owner,
    type: coupon.discountType,
    value: Number(coupon.discountValue),
  };
}

export type RedeemableCoupon = NonNullable<Awaited<ReturnType<typeof findCoupon>>>;
