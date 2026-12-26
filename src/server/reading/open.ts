import "server-only";

import { notFound } from "next/navigation";

import { reviewPaths } from "@/content/editor";
import type { User } from "@/generated/prisma/client";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { isReviewLink, reviewLink } from "@/lib/editor/review-link";
import { safeReturnPath, withReturnPath } from "@/lib/return-path";
import { requireUser } from "@/server/account/session";
import { getAgeAccess, requireAdult, requireAge } from "@/server/age/access";
import { isEditor } from "@/server/editor/access";
import { getActiveReview } from "@/server/editor/reviews";
import { hasContractAccess } from "@/server/publisher/passport";

import { getBook } from "./book";

/** İnceleyen editör ve eseri yayımlayacak yayınevi kilitli bölümleri de okur. */
export async function getReadableBook(user: User, slug: string) {
  const isReviewing = isEditor(user) && (await getActiveReview(user.id, slug)) !== null;
  const opened = await getBook(slug, user.id, isReviewing || (await hasContractAccess(user.id, slug)));
  return opened && (!opened.isAdult || (await getAgeAccess(user)).canReadAdult) ? opened : null;
}

/** Kitabın kapağını, içindekilerini ve sayfalarını açmadan önceki ortak kapı. */
export async function openBook(slug: string, part: string, query: SearchParams) {
  const readerPath = safeReturnPath(query.from, `/kitap/${slug}`);
  const place = `/oku/${slug}/${part}`;
  const user = await requireUser(isReviewLink(query) ? reviewLink(place) : withReturnPath(place, readerPath));
  const review = isReviewLink(query) && isEditor(user) ? await getActiveReview(user.id, slug) : null;

  const returnPath = review ? reviewPaths[review.stage] : readerPath;
  /** Kitabın içindeki bağlantılar; inceleme görünümü ve dönüş adresi korunur. */
  const link = (path: string) => (review ? reviewLink(path) : withReturnPath(path, returnPath));
  const opened = await getBook(slug, user.id, review !== null || (await hasContractAccess(user.id, slug)));

  if (!opened) notFound();
  await (opened.isAdult ? requireAdult : requireAge)(user, link(place));

  return { user, opened, book: opened.book, review, returnPath, link, page: textParam(query.sayfa) };
}
