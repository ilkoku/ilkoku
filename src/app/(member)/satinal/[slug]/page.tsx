import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import night from "@/components/account/night.module.css";
import styles from "@/components/checkout/checkout.module.css";
import { CheckoutSummary } from "@/components/checkout/CheckoutSummary";
import { PurchaseForm } from "@/components/checkout/PurchaseForm";
import { ActionButton } from "@/components/writer/ActionButton";
import { roleNames } from "@/content/account";
import { checkoutPage as page } from "@/content/checkout";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { price } from "@/lib/commerce/money";
import { checkoutPath, orderPath } from "@/lib/commerce/paths";
import { fillTemplate } from "@/lib/contracts/templates";
import { longDate } from "@/lib/format";
import { safeReturnPath, withReturnPath } from "@/lib/return-path";
import { requireAdult } from "@/server/age/access";
import { isCheckoutEnabled, isPaymentOpen, paymentChannels } from "@/server/commerce/checkout";
import { getOffer, type Offer } from "@/server/commerce/offer";
import { findPendingOrder, priceOffer } from "@/server/commerce/purchase";
import { cancelOrderAction } from "@/server/commerce/reader-actions";
import { getReaderTerms, type ReaderTerms } from "@/server/contracts/reader-terms";
import { db } from "@/server/db";
import { requireReader } from "@/server/reader/access";

export const metadata: Metadata = { title: page.seoTitle };

type CheckoutProps = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

/** Eser şu an neden alınamıyor? Alınabiliyorsa boş. */
function findObstacle({ state, seller }: Offer, terms: ReaderTerms | null, total: number) {
  if (state === "closed") return page.notices.closed;
  if (!terms) return page.notices.terms;
  if (!seller) return page.notices.seller;
  return total > 0 && !isPaymentOpen() ? page.notices.payment : null;
}

export default async function CheckoutPage({ params, searchParams }: CheckoutProps) {
  const [{ slug }, query] = [await params, await searchParams];
  const bookPath = `/kitap/${slug}`;
  const returnPath = safeReturnPath(query.from, bookPath);
  const path = withReturnPath(checkoutPath(slug), returnPath);

  const { user } = await requireReader(path);
  const offer = await getOffer(db(), slug, user.id);
  if (!offer) notFound();
  if (offer.isAdult) await requireAdult(user, path);

  const header = (
    <header className={styles.hero}>
      <div>
        <p className={night.eyebrow}>{page.eyebrow}</p>
        <h1>{offer.title}</h1>
        <p>
          {page.author}: {offer.author}
        </p>
      </div>
      <Link className={styles.quiet} href={returnPath}>
        {returnPath.split("?")[0] === bookPath ? page.back.book : page.back.other}
      </Link>
    </header>
  );

  if (offer.owned || offer.state === "free") {
    const texts = offer.owned ? page.owned : page.free;
    return (
      <div className={styles.page}>
        {header}
        <section className={styles.panel}>
          <h2>{texts.title}</h2>
          <p>{texts.text}</p>
          <div className={styles.links}>
            <Link className={night.button} href={withReturnPath(`/oku/${slug}/kapak`, bookPath)} prefetch={false}>
              {page.owned.read}
            </Link>
            {offer.owned?.orderNo ? (
              <Link className={styles.quiet} href={orderPath(offer.owned.orderNo)}>
                {page.owned.order}
              </Link>
            ) : null}
          </div>
        </section>
      </div>
    );
  }

  const terms = await getReaderTerms();
  const pending = await findPendingOrder(db(), user.id, offer.id);
  const code = textParam(query.kupon) ?? "";
  const owner = query.kuponTuru === "platform" || query.kuponTuru === "author" ? query.kuponTuru : undefined;
  const { coupon, quote } = await priceOffer(db(), offer, user.id, { code, owner });
  const obstacle = findObstacle(offer, terms, quote.total);
  const { eyebrow, title, text } = page.form;
  // Okur koşulları kendi bilgileriyle okur; onayda metnin herkes için aynı olan özeti saklanır.
  const values = {
    ad_soyad: user.fullName,
    eposta: user.email,
    rol: roleNames[user.role],
    tarih: longDate(new Date()),
    eser: offer.title,
  };

  return (
    <div className={styles.page}>
      {header}
      <ol className={styles.steps}>
        {page.steps.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            <small>{step.text}</small>
          </li>
        ))}
      </ol>
      {pending ? (
        <div className={styles.notice} role="status">
          <p>{page.pending.text}</p>
          <div className={styles.links}>
            <Link href={orderPath(pending.orderNo)}>{page.pending.link}</Link>
            <ActionButton
              className={styles.quiet}
              label={page.pending.cancel}
              question={page.pending.question}
              action={cancelOrderAction.bind(null, pending.orderNo)}
            />
          </div>
        </div>
      ) : null}
      {obstacle ? (
        <p className={styles.notice} role="status">
          {obstacle}
        </p>
      ) : null}

      <div className={styles.layout}>
        <section className={styles.panel}>
          <p className={night.eyebrow}>{eyebrow}</p>
          <h2>{quote.total === 0 ? title.zero : title.priced}</h2>
          <p>{text}</p>
          <PurchaseForm
            work={{ slug: offer.slug, title: offer.title }}
            total={quote.total}
            totalLabel={price(quote.total)}
            coupon={coupon?.code ?? ""}
            terms={terms && { ...terms, body: fillTemplate(terms.body, values) }}
            channels={paymentChannels.map((channel) => ({ ...channel, isReady: channel.isReady && isCheckoutEnabled() }))}
            isOpen={!obstacle && !pending}
          />
        </section>
        <CheckoutSummary offer={offer} quote={quote} coupon={coupon} request={{ code, owner }} returnPath={returnPath} />
      </div>
    </div>
  );
}
