import "server-only";

import { quotePrice } from "@/lib/commerce/quote";
import { getSession } from "@/server/account/session";
import { getReaderTerms } from "@/server/contracts/reader-terms";
import { db } from "@/server/db";
import { isReader } from "@/server/reader/access";

import { isPaymentOpen } from "./checkout";
import { getOffer } from "./offer";

export type BookSale = {
  /** Okurun ödeyeceği, KDV dahil tutar. */
  total: number;
  isOwned: boolean;
  /** Satın alma okur hesabıyla yapılır; ziyaretçi önce giriş yapar. */
  canBuy: boolean;
};

/** Eserin kitap sayfasındaki satışı; ücretsizse ya da şu anda satın alınamıyorsa boş. */
export async function getBookSale(slug: string): Promise<BookSale | null> {
  const session = await getSession();
  const offer = await getOffer(db(), slug, session?.userId ?? "");
  if (!offer || (offer.state !== "priced" && offer.state !== "zero")) return null;

  const { total } = quotePrice(offer.price, offer.isNetPrice, null);
  const isOpen = offer.seller !== null && (total === 0 || isPaymentOpen()) && (await getReaderTerms()) !== null;
  const isOwned = offer.owned !== null;
  return isOpen || isOwned ? { total, isOwned, canBuy: !isOwned && (!session || isReader(session.user)) } : null;
}
