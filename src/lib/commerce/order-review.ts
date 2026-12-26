import type {
  CouponOwner,
  EntitlementStatus,
  LedgerEntryType,
  OrderStatus,
  PaymentStatus,
  RefundStatus,
  WorkSellerMode,
} from "@/generated/prisma/client";

import { serviceFee, shareOf, vat } from "./money";
import { previewSettlement } from "./settlement";
import { taxReviewAt, type TaxReview } from "./tax-review";

export type ReviewedOrder = {
  status: OrderStatus;
  paidAt: Date | null;
  originalAmount: bigint;
  discountAmount: bigint;
  finalAmount: bigint;
  /** Yazarın payının hesaplanacağı tutar; İlkOku kuponu bunu azaltmaz. */
  authorEarningBaseAmount: bigint;
  couponOwnerSnapshot: CouponOwner | null;
  legalSnapshot: { sellerMode: WorkSellerMode } | null;
  priceQuoteSnapshot: {
    taxTreatment: string;
    vatRateBasisPoints: number;
    listNetAmount: bigint;
    listVatAmount: bigint;
    listGrossAmount: bigint;
    discountGrossAmount: bigint;
    payableGrossAmount: bigint;
  } | null;
  commissionRateSnapshot: { commissionRateBps: number; serviceFeeRateBps: number } | null;
  payments: { status: PaymentStatus; amount: bigint }[];
  refunds: { status: RefundStatus }[];
  entitlement: { status: EntitlementStatus } | null;
  financialLedgerEntries: { entryType: LedgerEntryType; amount: bigint }[];
  author: { taxReviewsAsWriter: TaxReview[] };
};

export type OrderIssue =
  | "notPaid"
  | "noSeller"
  | "platformSeller"
  | "price"
  | "commission"
  | "coupon"
  | "refund"
  | "payment"
  | "freePayment"
  | "ledger"
  | "access"
  | "taxReview"
  | "receipt";

/** Sipariş anında sabitlenen fiyatın parçaları birbirini ve siparişi tutuyor mu? */
function isPriceConsistent({ priceQuoteSnapshot: quote, ...order }: ReviewedOrder) {
  if (!quote || quote.taxTreatment !== "net_plus_vat" || quote.vatRateBasisPoints !== vat) return false;
  return (
    Number(quote.listVatAmount) === shareOf(Number(quote.listNetAmount), vat) &&
    quote.listNetAmount + quote.listVatAmount === quote.listGrossAmount &&
    quote.listGrossAmount - quote.discountGrossAmount === quote.payableGrossAmount &&
    quote.listGrossAmount === order.originalAmount &&
    quote.discountGrossAmount === order.discountAmount &&
    quote.payableGrossAmount === order.finalAmount
  );
}

const isCaptured = ({ status }: { status: PaymentStatus }) => status === "succeeded" || status === "refunded";

export function matchesPayment({ finalAmount, payments }: Pick<ReviewedOrder, "finalAmount" | "payments">) {
  if (finalAmount === BigInt(0)) return payments.length === 0;
  const captured = payments.filter(isCaptured);
  return captured.length === 1 && captured[0].amount === finalAmount;
}

export function matchesLedger({
  originalAmount,
  financialLedgerEntries,
}: Pick<ReviewedOrder, "originalAmount" | "financialLedgerEntries">) {
  const gross = financialLedgerEntries.filter(({ entryType }) => entryType === "sale_gross");
  return gross.length === 1 && gross[0].amount === originalAmount;
}

function findSaleIssues(order: ReviewedOrder): OrderIssue[] {
  const isFree = order.finalAmount === BigInt(0);
  const isGift = order.originalAmount === BigInt(0);
  const rate = order.commissionRateSnapshot;
  const issues: [OrderIssue, boolean][] = [
    ["notPaid", order.status !== "paid" || !order.paidAt],
    ["noSeller", !order.legalSnapshot],
    ["platformSeller", order.legalSnapshot?.sellerMode === "platform_direct"],
    // Fiyatı 0 olan eserin fiyat ve komisyon kaydı oluşmaz.
    ["price", !isGift && !isPriceConsistent(order)],
    ["commission", !isGift && (!rate || rate.commissionRateBps > 9000 || rate.serviceFeeRateBps !== serviceFee)],
    ["coupon", Boolean(order.couponOwnerSnapshot) || order.discountAmount > 0],
    ["refund", order.status === "refunded" || order.refunds.some(({ status }) => status !== "rejected")],
    [isFree ? "freePayment" : "payment", !matchesPayment(order)],
    ["ledger", !matchesLedger(order)],
    ["access", order.status === "paid" && order.entitlement?.status !== "active"],
  ];
  return issues.flatMap(([issue, isFound]) => (isFound ? [issue] : []));
}

/**
 * Siparişi hakediş hesabından önce denetler. Bütün kontroller geçerse yazarın ön hesabını çıkarır;
 * sonuç yalnız gösterilir, hiçbir hareket ya da ödeme oluşturmaz.
 */
export function reviewOrder(order: ReviewedOrder) {
  const saleIssues = findSaleIssues(order);
  const { state, review } = taxReviewAt(order.author.taxReviewsAsWriter, order.paidAt ?? new Date(0));
  const documentKind = state === "verified" && review ? review.documentKind : null;
  const quote = order.priceQuoteSnapshot;
  const rate = order.commissionRateSnapshot;

  // Hakediş matrahı yoksa vergi incelemesi de aranmaz.
  if (order.authorEarningBaseAmount === BigInt(0)) return { isFree: true, issues: saleIssues, documentKind, settlement: null };

  const issues: OrderIssue[] = [...saleIssues];
  if (!documentKind) issues.push("taxReview");
  if (documentKind === "self_employed_receipt") issues.push("receipt");

  const net = Number(quote?.listNetAmount ?? 0);
  return {
    isFree: false,
    issues,
    documentKind,
    settlement:
      issues.length === 0 && rate
        ? {
            total: Number(order.finalAmount),
            net,
            vat: Number(quote?.listVatAmount ?? 0),
            ...previewSettlement(net, rate.commissionRateBps, documentKind === "commercial_invoice"),
          }
        : null,
  };
}

export type OrderReview = ReturnType<typeof reviewOrder>;
