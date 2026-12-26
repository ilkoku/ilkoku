import "server-only";

import type { PaymentMethod } from "@/generated/prisma/client";

import { findProvider } from "./payment-providers";

/** Satın alma, yayına alınırken sunucu ayarından ayrıca açılır. */
export const isCheckoutEnabled = () => process.env.COMMERCE_CHECKOUT_ENABLED === "true";

export type PaymentChannel = { method: PaymentMethod; isReady: boolean };

/** Okura sunulan ödeme kanalları; deneme kanalı yalnız geliştirme ortamında listeye girer. */
export const paymentChannels: PaymentChannel[] = [
  { method: "card", isReady: findProvider("card") !== null },
  { method: "carrier", isReady: findProvider("carrier") !== null },
  ...(findProvider("test") ? [{ method: "test", isReady: true } as const] : []),
];

/** Okur gerçek fiyatlı bir eseri ödeyebilir mi? */
export const isPaymentOpen = () => isCheckoutEnabled() && paymentChannels.some(({ isReady }) => isReady);
