import "server-only";

import { db } from "@/server/db";

import { findProvider, testProvider } from "./payment-providers";

const listLimit = 200;

export const getReaderOrders = (readerId: string) =>
  db().order.findMany({
    where: { readerId },
    orderBy: { createdAt: "desc" },
    take: listLimit,
    include: { work: { select: { title: true, slug: true } } },
  });

/** Okurun kendi siparişi. Satıcı ve onay, eserin bugünkü haliyle değil siparişe yazıldıkları gibi okunur. */
export const getReaderOrder = (readerId: string, orderNo: string) =>
  db().order.findFirst({
    where: { readerId, orderNo },
    include: {
      work: { select: { title: true, slug: true } },
      entitlement: { select: { status: true } },
      priceQuoteSnapshot: true,
      legalSnapshot: true,
      consent: true,
    },
  });

/** Okurun sonuç bekleyen deneme ödemesi; deneme kanalı kapalıysa boş. */
export async function getReaderPayment(readerId: string, paymentId: string) {
  if (!findProvider("test")) return null;
  return db().payment.findFirst({
    where: { id: paymentId, provider: testProvider.code, status: "pending", order: { is: { readerId } } },
    include: { order: { select: { orderNo: true, work: { select: { title: true } } } } },
  });
}
