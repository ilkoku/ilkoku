import { writerComments } from "@/content/writer";
import type { CommentSummary } from "@/server/writer/comments";

import { StatLine } from "./StatLine";

const texts = writerComments.stats;

export const answerRate = ({ total, waiting }: Pick<CommentSummary, "total" | "waiting">) =>
  `%${total === 0 ? 0 : Math.round(((total - waiting) / total) * 100)}`;

export function CommentStats({ summary }: { summary: CommentSummary }) {
  const { total, waiting, last30Days } = summary;
  return (
    <StatLine
      stats={[
        { label: texts.total, value: total },
        { label: texts.answered, value: total - waiting },
        { label: texts.waiting, value: waiting },
        { label: texts.rate, value: answerRate(summary) },
        { label: texts.last30Days, value: last30Days },
      ]}
    />
  );
}
