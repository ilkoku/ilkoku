import type { AuthorTaxDocumentKind, AuthorTaxReviewDecision } from "@/generated/prisma/client";

export type TaxReview = {
  documentKind: AuthorTaxDocumentKind;
  decision: AuthorTaxReviewDecision;
  validUntil: Date | null;
  reviewedAt: Date;
};

export type TaxReviewState = AuthorTaxReviewDecision | "missing" | "expired";

/** Yazarın belge durumu, verilen tarihte bilinen son karara göre. Sonradan verilen karar geçmişe uygulanmaz. */
export function taxReviewAt(reviews: TaxReview[], date: Date): { state: TaxReviewState; review: TaxReview | null } {
  const review = reviews
    .filter(({ reviewedAt }) => reviewedAt <= date)
    .reduce<TaxReview | null>((latest, item) => (latest && latest.reviewedAt >= item.reviewedAt ? latest : item), null);
  if (!review) return { state: "missing", review };
  const isExpired = review.decision === "verified" && (!review.validUntil || review.validUntil <= date);
  return { state: isExpired ? "expired" : review.decision, review };
}
