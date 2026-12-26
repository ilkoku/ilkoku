import "server-only";

import { z } from "zod";

import { couponsPage } from "@/content/commerce";
import { parsePrice } from "@/lib/commerce/money";
import { dayField, emptyToNull } from "@/server/form";

const { errors } = couponsPage;
const limitField = z.preprocess(
  emptyToNull,
  z.coerce.number(errors.limit).int(errors.limit).min(1, errors.limit).max(60_000, errors.limit).nullable(),
);

export const hasEnded = (endsAt: Date | null) => endsAt !== null && endsAt <= new Date();

/** Yazar ve İlkOku kuponlarında ortak olan kod, indirim, tarih ve sınırlar. */
export const couponTerms = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,32}$/, errors.code),
    discountType: z.enum(["percent", "fixed"], errors.value),
    discountValue: z.string(),
    startsAt: dayField("00:00:00", errors.dates),
    endsAt: dayField("23:59:59", errors.dates),
    totalUsageLimit: limitField,
    perUserUsageLimit: limitField.transform((limit) => limit ?? 1),
  })
  .refine(({ startsAt, endsAt }) => !startsAt || !endsAt || startsAt < endsAt, errors.dates)
  .refine(({ endsAt }) => !hasEnded(endsAt), errors.ended)
  .refine(({ totalUsageLimit: total, perUserUsageLimit: perUser }) => !total || perUser <= total, errors.userLimit)
  .transform((coupon, context) => {
    const isPercent = coupon.discountType === "percent";
    const discountValue = isPercent ? Number(coupon.discountValue) : (parsePrice(coupon.discountValue) ?? 0);
    if (!Number.isInteger(discountValue) || discountValue < 1 || (isPercent && discountValue > 100)) {
      context.addIssue({ code: "custom", message: errors.value });
      return z.NEVER;
    }
    return { ...coupon, discountValue };
  });

export type CouponTerms = z.infer<typeof couponTerms>;
