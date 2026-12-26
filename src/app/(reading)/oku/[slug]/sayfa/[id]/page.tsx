import { notFound } from "next/navigation";

import { BookPlace } from "@/components/reading/BookPlace";
import type { SearchParams } from "@/lib/catalog/query";
import { openBook } from "@/server/reading/open";
import { readingMetadata } from "@/server/reading/title";

type Props = { params: Promise<{ slug: string; id: string }>; searchParams: Promise<SearchParams> };

/** Önsöz, ithaf, teşekkür gibi bölüm dışı sayfalar. */
export const generateMetadata = async ({ params }: Props) => readingMetadata((await params).slug);

export default async function SpecialPage({ params, searchParams }: Props) {
  const [{ slug, id }, query] = await Promise.all([params, searchParams]);
  const opened = await openBook(slug, `sayfa/${id}`, query);
  const item = opened.book.items.find((other) => other.id === id && other.chapter === null && !other.isContents);
  if (!item) notFound();

  return <BookPlace {...opened} item={item} />;
}
