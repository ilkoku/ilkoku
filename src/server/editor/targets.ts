import "server-only";

import { recommendationsPage, reviewPaths } from "@/content/editor";
import { db } from "@/server/db";
import { relatedIds, type Related } from "@/server/notifications/list";

/** Eser bildirimleri editörü eserin sayfasına değil, o eserdeki görevine ya da önerisine götürür. */
export async function getEditorTargets(editorId: string, related: Related[]) {
  const where = { workId: { in: relatedIds(related, "work") } };
  const assignments = await db().editorReviewAssignment.findMany({
    where: { ...where, editorId, status: { in: ["assigned", "in_progress", "completed"] } },
    select: { workId: true, stage: true, work: { select: { editorReviewStatus: true } } },
  });
  const recommendations = await db().editorRecommendation.findMany({
    where: { ...where, recipientEditorId: editorId },
    select: { workId: true },
  });
  return new Map([
    ...recommendations.map(({ workId }) => [workId, recommendationsPage.path] as const),
    ...assignments.map(
      ({ workId, stage, work }) =>
        [workId, reviewPaths[work.editorReviewStatus === "completed" ? "completed" : stage]] as const,
    ),
  ]);
}
