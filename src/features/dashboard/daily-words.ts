import "server-only";

import type { WorkWithChapterSummary } from "@/features/works/types";
import { getWriterWordsWrittenToday } from "@/lib/writer-daily-words";

export function getWriterDailyWordsForWorks(
  authorId: string,
  works: WorkWithChapterSummary[],
) {
  const totalWords = works.reduce(
    (total, work) => total + work.totalWords,
    0,
  );

  return getWriterWordsWrittenToday(authorId, totalWords);
}
