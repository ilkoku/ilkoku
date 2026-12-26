import "server-only";

import { after } from "next/server";

import { checkoutPage } from "@/content/checkout";
import type { PaymentMethod } from "@/generated/prisma/client";
import { orderPath } from "@/lib/commerce/paths";
import { quotePrice } from "@/lib/commerce/quote";
import { AccountError } from "@/server/account/error";
import { getReaderTerms } from "@/server/contracts/reader-terms";
import { db, type Transaction } from "@/server/db";
import { appUrl } from "@/server/mail/letter";
import type { Reader } from "@/server/reader/works";

import { isCheckoutEnabled } from "./checkout";
import { getOffer, type Offer } from "./offer";
import { mailOrder } from "./order-notice";
import { completeOrder, placeOrder } from "./orders";
import { findProvider } from "./payment-providers";
import { abandonPayment } from "./payments";
import { findCoupon, type CouponRequest } from "./redemption";

const { problems } = checkoutPage;

/** Eserin bu okura fiyatı; kupon yalnız gerçek fiyatı olan eserde uygulanır. */
export async function priceOffer(database: Transaction, offer: Offer, readerId: string, request: CouponRequest | null) {
  const coupon = request?.code && offer.state === "priced" ? await findCoupon(database, offer, readerId, request) : null;
  return { coupon, quote: quotePrice(offer.price, offer.isNetPrice, coupon) };
}

export const findPendingOrder = (database: Transaction, readerId: string, workId: string) =>
  database.order.findFirst({
    where: { readerId, workId, status: "pending_payment" },
    orderBy: { createdAt: "desc" },
    select: { orderNo: true },
  });

export type PurchaseRequest = {
  slug: string;
  couponCode: string;
  /** Okurun ekranda gördüğü toplam ve okuduğu koşulların özeti; biri değiştiyse sipariş açılmaz. */
  seenTotal: number;
  seenTerms: string;
  method: PaymentMethod | null;
};

type Visitor = { ip: string | null; userAgent: string | null };
type PurchaseResult = { owned: true } | { orderNo: string } | { paymentUrl: string };

/**
 * Satın almanın tamamı. Toplam 0 TL ise eser hemen açılır; değilse sipariş ödeme bekler ve okur ödeme
 * sayfasına gider. Okurun satırı kilitli olduğundan iki sekmeden gelen istek tek sipariş açar.
 */
export async function purchase(reader: Reader, request: PurchaseRequest, visitor: Visitor): Promise<PurchaseResult> {
  const { id: readerId, canReadAdult } = reader;
  const terms = await getReaderTerms();
  if (!terms) throw new AccountError(problems.terms);
  if (terms.hash !== request.seenTerms) throw new AccountError(problems.changed);
  const provider = request.method && isCheckoutEnabled() ? findProvider(request.method) : null;

  const opened = await db().$transaction(
    async (transaction) => {
      await transaction.$queryRaw`SELECT id FROM User WHERE id = ${readerId} FOR UPDATE`;
      const offer = await getOffer(transaction, request.slug, readerId);
      const isOpen = offer?.state === "zero" || offer?.state === "priced";
      if (!isOpen || (offer.isAdult && !canReadAdult)) throw new AccountError(problems.notForSale);
      if (offer.owned) return null;
      if (!offer.seller) throw new AccountError(problems.seller);
      if (await findPendingOrder(transaction, readerId, offer.id)) throw new AccountError(problems.pending);

      // Aynı kuponu aynı anda kullanan okurlar kullanım sınırını birlikte aşamasın.
      await transaction.$queryRaw`SELECT id FROM Coupon WHERE code = ${request.couponCode} FOR UPDATE`;
      const { coupon, quote } = await priceOffer(transaction, offer, readerId, { code: request.couponCode });
      if (request.couponCode && !coupon) throw new AccountError(problems.coupon);
      if (quote.total !== request.seenTotal) throw new AccountError(problems.changed);
      if (quote.total > 0 && !provider) throw new AccountError(problems.method);

      const order = await placeOrder(transaction, {
        readerId,
        offer: { ...offer, seller: offer.seller },
        quote,
        coupon,
        terms,
        visitor,
      });
      if (!provider || quote.total === 0) {
        await completeOrder(transaction, order.id);
        return { order, payment: null };
      }
      const payment = await transaction.payment.create({
        data: {
          orderId: order.id,
          method: provider.method,
          provider: provider.code,
          amount: order.finalAmount,
          currency: order.currency,
        },
      });
      return { order, payment };
    },
    { isolationLevel: "ReadCommitted" },
  );

  if (!opened) return { owned: true };
  const { order, payment } = opened;
  if (!provider || !payment) {
    after(() => mailOrder(order.id));
    return { orderNo: order.orderNo };
  }

  try {
    const { transactionId, url } = await provider.start({
      paymentId: payment.id,
      orderNo: order.orderNo,
      amount: payment.amount,
      currency: payment.currency,
      returnUrl: `${appUrl}${orderPath(order.orderNo)}`,
    });
    await db().payment.update({ where: { id: payment.id }, data: { providerTransactionId: transactionId } });
    return { paymentUrl: url };
  } catch (error) {
    console.error("Ödeme sayfası açılamadı:", error);
    await abandonPayment(payment.id, "failed", { code: "PROVIDER_START_FAILED", message: "Ödeme sayfası açılamadı." });
    throw new AccountError(problems.provider);
  }
}

/** Okur ödemesini tamamlamadığı siparişten vazgeçer. */
export async function cancelPendingOrder(readerId: string, orderNo: string) {
  const order = await db().order.findFirst({
    where: { readerId, orderNo, status: "pending_payment" },
    select: { payments: { where: { status: "pending" }, select: { id: true } } },
  });
  for (const { id } of order?.payments ?? []) await abandonPayment(id, "cancelled");
}
