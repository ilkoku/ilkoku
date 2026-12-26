import { randomUUID } from "node:crypto";

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DeskEntry } from "@/components/writer/editor/DeskEntry";
import { writingDesk } from "@/content/writer";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { readWarnings } from "@/lib/work-content";
import { guides } from "@/lib/writing-school";
import { moodOf } from "@/lib/writer/atmosphere/mood-of";
import { isResuming } from "@/lib/writer/desk-path";
import { AccountError } from "@/server/account/error";
import { requireWriter } from "@/server/writer/access";
import { getItems, openBook } from "@/server/writer/book";
import { isPaidWork } from "@/server/writer/publish";
import { addWritingDay, getWordsToday } from "@/server/writer/days";
import { getDesk } from "@/server/writer/desk-settings";

type Props = { params: Promise<{ workId: string }>; searchParams: Promise<SearchParams> };

export const metadata: Metadata = { title: writingDesk.seoTitle, robots: { index: false, follow: false } };

export default async function WritingPage({ params, searchParams }: Props) {
  const [{ workId }, { parca, yer }] = await Promise.all([params, searchParams]);
  const writer = await requireWriter(`/yazmaya-devam/${workId}`);
  const book = await openBook(writer.id, workId).catch((error: unknown) => {
    if (error instanceof AccountError) notFound();
    throw error;
  });

  const { work, outline } = book;
  const items = await getItems(writer.id, workId);
  // Adres bir parçayı göstermiyorsa en son yazılan bölüm açılır.
  const latest = items.filter(({ kind }) => kind === "chapter").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const item = items.find(({ id }) => id === textParam(parca)) ?? latest.at(0) ?? items[0];

  return (
    <DeskEntry
      opening={randomUUID()}
      work={{
        id: work.id,
        slug: work.slug,
        title: work.title,
        genre: work.genre,
        guideHref: guides.find(({ label }) => label === work.genre)?.href ?? null,
        coverUrl: work.coverUrl,
        classification: {
          rating: work.contentRating,
          warnings: readWarnings(work.contentWarnings),
          confirmed: work.contentRatingConfirmedAt !== null,
        },
        isPublished: work.status === "published",
        isActive: work.isActive,
        isPaid: await isPaidWork(work.id),
      }}
      genreMood={moodOf(work.genre)}
      outline={outline}
      item={item}
      startsAtEnd={isResuming(textParam(yer))}
      wordsToday={await getWordsToday(writer.id)}
      writingDays={await addWritingDay(writer.id)}
      {...await getDesk(writer.id)}
    />
  );
}
