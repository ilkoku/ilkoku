import "server-only";

import type { Metadata } from "next";

import { db } from "@/server/db";
import { publishedChapter, visibleWork } from "@/server/reader/visible";

/** Sekmenin ve ekran okuyucunun söylediği başlık. 18+ eserin adı kapıdan önce yazılmaz. */
export async function readingMetadata(slug: string, label?: string): Promise<Metadata> {
  const work = await db().work.findFirst({
    where: { AND: [visibleWork(true), { slug }] },
    select: { title: true, contentRating: true },
  });
  if (!work || work.contentRating === "adult_18") return {};
  return { title: [label, work.title, "İlkOku"].filter(Boolean).join(" | ") };
}

/** Bölümün adı, yalnız yayımlanmışsa. */
export async function chapterLabel(slug: string, position: number) {
  const chapter = await db().chapter.findFirst({
    where: { ...publishedChapter, position, work: { is: { slug } } },
    select: { title: true },
  });
  return chapter?.title;
}
