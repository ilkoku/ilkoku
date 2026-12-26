import Form from "next/form";
import Link from "next/link";

import night from "@/components/account/night.module.css";
import { checkoutPage } from "@/content/checkout";
import { price } from "@/lib/commerce/money";
import { checkoutPath } from "@/lib/commerce/paths";
import type { Quote } from "@/lib/commerce/quote";
import { withReturnPath } from "@/lib/return-path";
import type { Offer } from "@/server/commerce/offer";
import type { CouponRequest, RedeemableCoupon } from "@/server/commerce/redemption";

import styles from "./checkout.module.css";

const { summary, coupons } = checkoutPage;

type CheckoutSummaryProps = {
  offer: Offer;
  quote: Quote;
  coupon: RedeemableCoupon | null;
  /** Adresten gelen kupon kodu ve hangi kutuya yazıldığı. */
  request: CouponRequest;
  returnPath: string;
};

/** Fiyatın dökümü, kupon kutuları ve satıcı bilgisi. */
export function CheckoutSummary({ offer, quote, coupon, request, returnPath }: CheckoutSummaryProps) {
  const { slug, title, author, seller } = offer;
  const canUseCoupon = offer.state === "priced";
  const filledOwner = coupon?.owner ?? request.owner ?? "platform";

  return (
    <aside className={styles.panel} aria-label={summary.label}>
      <p className={night.eyebrow}>{summary.eyebrow}</p>
      <h2>{summary.title}</h2>
      <dl className={styles.amounts}>
        <div>
          <dt>{quote.tax === null ? summary.price : summary.netPrice}</dt>
          <dd>{price(quote.listed)}</dd>
        </div>
        {quote.tax === null ? null : (
          <div>
            <dt>{summary.tax}</dt>
            <dd>{price(quote.tax)}</dd>
          </div>
        )}
        {coupon ? (
          <div>
            <dt>{coupons.owners[coupon.owner].discount}</dt>
            <dd>{price(-quote.discounted)}</dd>
          </div>
        ) : null}
        <div>
          <dt>{summary.total}</dt>
          <dd>{price(quote.total)}</dd>
        </div>
      </dl>

      <section className={styles.coupons} aria-label={coupons.title}>
        <h3>{coupons.title}</h3>
        <p>{coupons.text}</p>
        {(["platform", "author"] as const).map((owner) => (
          <Form key={owner} action={checkoutPath(slug)} scroll={false}>
            <input type="hidden" name="from" value={returnPath} />
            <input type="hidden" name="kuponTuru" value={owner} />
            <label>
              {coupons.owners[owner].label}
              <input
                name="kupon"
                defaultValue={owner === filledOwner ? request.code : ""}
                placeholder={coupons.owners[owner].placeholder}
                disabled={!canUseCoupon}
                autoComplete="off"
                maxLength={64}
                required
              />
            </label>
            <button type="submit" className={styles.quiet} disabled={!canUseCoupon}>
              {coupons.apply}
            </button>
          </Form>
        ))}
        {canUseCoupon ? null : <p>{coupons.closed}</p>}
        {canUseCoupon && request.code ? (
          <p className={coupon ? styles.applied : styles.invalid} role="status">
            {coupon ? coupons.applied(coupon.code) : coupons.invalid}
          </p>
        ) : null}
        {request.code ? <Link href={withReturnPath(checkoutPath(slug), returnPath)}>{coupons.remove}</Link> : null}
      </section>

      <div className={styles.facts}>
        <strong>{title}</strong>
        <span>
          {checkoutPage.author}: {author}
        </span>
        {seller ? (
          <>
            <span>
              {summary.seller.name}: {seller.sellerName}
            </span>
            <span>
              {summary.seller.address}: {seller.sellerAddress}
            </span>
            <span>
              {summary.seller.contact}: {seller.sellerEmail}
            </span>
          </>
        ) : null}
        <span>{summary.platform}</span>
        <span>{summary.product}</span>
      </div>
    </aside>
  );
}
