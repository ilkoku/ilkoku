import type { CouponDiscountType, CouponOwner } from "@/generated/prisma/client";

import { shareOf, vat } from "./money";

export type Discount = { owner: CouponOwner; type: CouponDiscountType; value: number };

/** Okurun ödeyeceği tutar ve parçaları. Kupon, KDV eklenmiş fiyattan düşer. */
export function quotePrice(listed: number, isNet: boolean, discount: Discount | null) {
  const tax = isNet ? shareOf(listed, vat) : 0;
  const gross = listed + tax;
  const wanted = discount?.type === "percent" ? Math.floor((gross * discount.value) / 100) : (discount?.value ?? 0);
  const discounted = Math.min(wanted, gross);
  const total = gross - discounted;

  return {
    listed,
    /** Eski kayıtlarda fiyatın içindeki KDV bilinmez; boş kalır. */
    tax: isNet ? tax : null,
    gross,
    discounted,
    total,
    /** Yazarın hakedişinin hesaplanacağı tutar: İlkOku kuponunun maliyeti yazara yansımaz. */
    earningBase: discount?.owner === "author" ? total : gross,
  };
}

export type Quote = ReturnType<typeof quotePrice>;
