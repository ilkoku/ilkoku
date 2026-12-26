import { notFound } from "next/navigation";

import { BookPlace } from "@/components/reading/BookPlace";
import type { SearchParams } from "@/lib/catalog/query";
import { openBook } from "@/server/reading/open";
import { chapterLabel, readingMetadata } from "@/server/reading/title";

type Props = { params: Promise<{ slug: string; bolum: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props) {
  const { slug, bolum } = await params;
  return readingMetadata(slug, await chapterLabel(slug, Number(bolum.replace("bolum-", "")) || 0));
}

export default async function ChapterPage({ params, searchParams }: Props) {
  const [{ slug, bolum }, query] = await Promise.all([params, searchParams]);
  const opened = await openBook(slug, bolum, query);
  const item = opened.book.items.find(({ chapter }) => bolum === `bolum-${chapter}`);
  if (!item) notFound();

  return <BookPlace {...opened} item={item} />;
}
