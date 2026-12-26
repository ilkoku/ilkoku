import "server-only";

import type { PaymentMethod } from "@/generated/prisma/client";
import { testPaymentPath } from "@/lib/commerce/paths";

export type PaymentRequest = { paymentId: string; orderNo: string; amount: bigint; currency: string; returnUrl: string };

/** Ödeme kuruluşunun, imzası doğrulanmış sonuç bildirimi. */
export type PaymentNotice = {
  transactionId: string;
  amount: bigint;
  currency: string;
  outcome: "succeeded" | "failed" | "cancelled";
  failure?: { code: string; message: string };
};

/**
 * Bir ödeme kuruluşunun bağlantısı. `start` okuru yollayacağımız ödeme sayfasını açar; `readNotice`
 * bildirimin imzasını denetler ve kuruluştan gelmediyse boş döner.
 */
export type PaymentProvider = {
  code: string;
  method: PaymentMethod;
  start: (request: PaymentRequest) => Promise<{ transactionId: string; url: string }>;
  readNotice: (headers: Headers, body: string) => Promise<PaymentNotice | null>;
};

/** Para çekmeyen deneme ödemesi: sonucu, sitenin kendi deneme sayfasındaki düğmeler verir. */
export const testProvider: PaymentProvider = {
  code: "test",
  method: "test",
  start: async ({ paymentId }) => ({ transactionId: paymentId, url: testPaymentPath(paymentId) }),
  readNotice: async () => null,
};

/** Anlaşma yapılan ödeme kuruluşları buraya eklenir. Deneme ödemesi yayındaki sitede hiçbir zaman açılmaz. */
const providers: PaymentProvider[] = process.env.NODE_ENV === "production" ? [] : [testProvider];

export const findProvider = (method: PaymentMethod) => providers.find((provider) => provider.method === method) ?? null;
export const findProviderByCode = (code: string) => providers.find((provider) => provider.code === code) ?? null;
