import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { ReviewDraft, ReviewRow, ReviewStage, ReviewView } from "@/lib/editor/types";
import { reviewLink } from "@/lib/editor/review-link";
import { countWords } from "@/lib/words";
import { db } from "@/server/db";
import { authorName, publishedChapter, visibleWork } from "@/server/reader/visible";

const activeStatuses = ["in_progress", "awaiting_second_editor", "second_in_progress"] as const;

/** Birinci editör, eser ikinci aşamadayken de görevini izlemeyi sürdürür. */
const ownReviews = {
  first: (editorId: string) => ({ assignedEditorId: editorId, editorReviewStatus: { in: [...activeStatuses] } }),
  second: (editorId: string) => ({
    editorReviewStatus: "second_in_progress",
    editorReviewAssignments: { some: { editorId, stage: "second", status: { in: ["assigned", "in_progress"] } } },
  }),
  completed: (editorId: string) => ({
    editorReviewStatus: "completed",
    editorReviewAssignments: { some: { editorId, status: "completed" } },
  }),
} satisfies Record<ReviewView, (editorId: string) => Prisma.WorkWhereInput>;

/** Yazarın pasife aldığı eser listede kalır; editör görevini görmeyi ve bırakmayı sürdürür. */
const openWork = { archivedAt: null } as const;

export async function getReviews(editorId: string, view: ReviewView): Promise<ReviewRow[]> {
  const works = await db().work.findMany({
    where: { AND: [ownReviews[view](editorId), openWork] },
    orderBy: view === "completed" ? { editorReviewCompletedAt: "desc" } : { updatedAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      isActive: true,
      visibility: true,
      editorReviewStatus: true,
      editorReviewCompletedAt: true,
      author: { select: { displayName: true, fullName: true } },
      chapters: { where: publishedChapter, orderBy: { position: "asc" }, select: { position: true, content: true } },
      editorReviewAssignments: { where: { stage: "second" }, select: { editorId: true, invitedEmail: true } },
      editorFeedback: {
        where: { editorId, isProfessionalReview: true, reportStatus: "completed" },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { title: true, content: true },
      },
    },
  });

  return works.map((work) => {
    const { chapters, editorReviewStatus: status, editorReviewAssignments: [second] } = work;
    const isMyTurn = status === (view === "first" ? "in_progress" : "second_in_progress") && view !== "completed";
    const isPublished = work.isActive && work.status === "published" && work.visibility === "public" && chapters.length > 0;
    return {
      id: work.id,
      slug: work.slug,
      title: work.title,
      author: authorName(work.author),
      words: chapters.reduce((sum, { content }) => sum + countWords(content), 0),
      chapterCount: chapters.length,
      status,
      completedAt: work.editorReviewCompletedAt?.toISOString() ?? null,
      reviewPath: isMyTurn && isPublished ? reviewLink(`/oku/${work.slug}/bolum-${chapters[0].position}`) : null,
      isPublished,
      canRelease: isMyTurn,
      waiting: status === "awaiting_second_editor" && !second?.editorId ? { email: second?.invitedEmail ?? null } : null,
      report: work.editorFeedback.at(0) ?? null,
    };
  });
}

/** Teslim edilmiş raporlar: editörün kendi raporu ve birinci editörse bağımsız ikinci rapor. */
export async function getReports(editorId: string, workId: string) {
  const assignment = await db().editorReviewAssignment.findFirst({
    where: { workId, editorId, status: "completed", work: { is: openWork } },
    select: { stage: true, work: { select: { slug: true, title: true, editorReviewStatus: true } } },
  });
  if (!assignment) return null;

  const { stage, work } = assignment;
  const seesSecond = stage === "first" && work.editorReviewStatus === "completed";
  const reports = await db().editorFeedback.findMany({
    where: {
      workId,
      isProfessionalReview: true,
      reportStatus: "completed",
      ...(seesSecond ? {} : { editorId }),
    },
    orderBy: { createdAt: "asc" },
    select: { id: true, editorId: true, title: true, content: true, category: true, createdAt: true },
  });
  return {
    slug: work.slug,
    title: work.title,
    status: work.editorReviewStatus,
    reports: reports
      .map(({ editorId: writer, createdAt, ...report }) => ({
        ...report,
        sentAt: createdAt.toISOString(),
        isOwn: writer === editorId,
      }))
      .toSorted((a, b) => Number(b.isOwn) - Number(a.isOwn)),
  };
}

export type ActiveReview = { workId: string; stage: ReviewStage; draft: ReviewDraft | null };

/** Okuma ekranında açılacak inceleme: sıra bu editörde değilse boş. */
export async function getActiveReview(editorId: string, slug: string): Promise<ActiveReview | null> {
  const work = await db().work.findFirst({
    where: {
      AND: [
        visibleWork(true),
        { slug, OR: [{ assignedEditorId: editorId, editorReviewStatus: "in_progress" }, ownReviews.second(editorId)] },
      ],
    },
    select: {
      id: true,
      editorReviewStatus: true,
      editorFeedback: {
        where: { editorId, isProfessionalReview: true, reportStatus: "draft" },
        orderBy: { updatedAt: "desc" },
        take: 1,
      },
    },
  });
  if (!work) return null;

  const [draft] = work.editorFeedback;
  return {
    workId: work.id,
    stage: work.editorReviewStatus === "in_progress" ? "first" : "second",
    draft: draft
      ? {
          title: draft.title,
          content: draft.content,
          category: draft.category,
          isImportant: draft.priority === "important",
          updatedAt: draft.updatedAt.toISOString(),
        }
      : null,
  };
}
