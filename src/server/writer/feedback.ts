import "server-only";

import { cache } from "react";

import type { Prisma } from "@/generated/prisma/client";
import type { FeedbackEntry, FeedbackStatus, ReviewProgress } from "@/lib/writer/feedback";
import { db } from "@/server/db";

/** Yazar yalnız tamamlanmış raporları görür; profesyonel raporlar inceleme bütünüyle bitince açılır. */
const visibleTo = (authorId: string) =>
  ({
    authorId,
    reportStatus: "completed",
    OR: [{ isProfessionalReview: false }, { work: { is: { editorReviewStatus: "completed" } } }],
  }) satisfies Prisma.EditorFeedbackWhereInput;

/** Bir raporu okunmamış dosya okunmamış, bütün raporları arşivli dosya arşivlidir. */
function statusOf(statuses: FeedbackStatus[]): FeedbackStatus {
  if (statuses.includes("unread")) return "unread";
  return statuses.every((status) => status === "archived") ? "archived" : "read";
}

/** Yazarın geri bildirimleri, en yeni başta. Bir eserin profesyonel raporları tek dosyada toplanır. */
export const getFeedback = cache(async (authorId: string): Promise<FeedbackEntry[]> => {
  const rows = await db().editorFeedback.findMany({
    where: visibleTo(authorId),
    orderBy: { createdAt: "desc" },
    include: {
      assignment: { select: { stage: true } },
      chapter: { select: { title: true, structureItem: { select: { id: true } } } },
      editor: { select: { fullName: true } },
      work: { select: { id: true, title: true, status: true } },
    },
  });
  const groups = Map.groupBy(rows, (row) => (row.isProfessionalReview ? `inceleme-${row.work.id}` : row.id));

  return [...groups].map(([id, group]) => {
    const [{ work }] = group;
    const reports = group.map((row) => ({
      id: row.id,
      title: row.title,
      content: row.content,
      category: row.category,
      editor: row.editor.fullName,
      isImportant: row.priority === "important",
      createdAt: row.createdAt.toISOString(),
      stage: row.assignment?.stage ?? ("first" as const),
      chapter: row.chapter && { title: row.chapter.title, itemId: row.chapter.structureItem?.id ?? null },
    }));
    return {
      id,
      work: { id: work.id, title: work.title, isArchived: work.status === "archived" },
      isProfessional: group[0].isProfessionalReview,
      status: statusOf(group.map(({ status }) => status)),
      isImportant: reports.some(({ isImportant }) => isImportant),
      createdAt: reports[0].createdAt,
      reports: reports.toSorted((a, b) => a.stage.localeCompare(b.stage)),
    };
  });
});

/** Yazarın editörde bekleyen ya da incelenen eserleri. */
export async function getReviewProgress(authorId: string): Promise<ReviewProgress[]> {
  const works = await db().work.findMany({
    where: { authorId, status: { not: "archived" }, editorReviewStatus: { notIn: ["not_requested", "completed"] } },
    orderBy: { editorReviewRequestedAt: "desc" },
    select: { id: true, title: true, editorReviewStatus: true },
  });
  return works.flatMap(({ id, title, editorReviewStatus: status }) =>
    status === "not_requested" || status === "completed" ? [] : [{ workId: id, title, status }],
  );
}

export async function markFeedback(authorId: string, ids: string[], status: "read" | "archived") {
  const now = new Date();
  await db().editorFeedback.updateMany({
    where: { ...visibleTo(authorId), id: { in: ids } },
    data: status === "read" ? { status, readAt: now, archivedAt: null } : { status, archivedAt: now },
  });
}
