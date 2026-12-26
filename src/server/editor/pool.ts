import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { reviewPaths } from "@/content/editor";
import { db } from "@/server/db";
import { countUnread } from "@/server/notifications/list";

import { findWorks, finishedWork } from "./works";

const waiting = { status: "waiting", source: "pool", editorId: null } as const;

/** Kimse kendi eserini inceleyemez; ikinci editör de birinciden başka biri olmalıdır. */
const poolOf = {
  first: (editorId: string) => ({
    AND: [
      finishedWork,
      {
        editorReviewStatus: "requested",
        assignedEditorId: null,
        authorId: { not: editorId },
        editorReviewAssignments: { some: { stage: "first", ...waiting } },
      },
    ],
  }),
  second: (editorId: string) => ({
    AND: [
      finishedWork,
      {
        editorReviewStatus: "awaiting_second_editor",
        authorId: { not: editorId },
        NOT: { assignedEditorId: editorId },
        editorReviewAssignments: { some: { stage: "second", ...waiting } },
      },
    ],
  }),
} satisfies Record<string, (editorId: string) => Prisma.WorkWhereInput>;

/** Bekleyen talepler; en uzun süredir bekleyen başta. */
export async function getPools(editorId: string) {
  const order = { orderBy: { editorReviewRequestedAt: "asc" } } as const;
  const [first, second] = await Promise.all([
    findWorks(editorId, poolOf.first(editorId), order),
    findWorks(editorId, poolOf.second(editorId), order),
  ]);
  return { first, second };
}

/** Verilen eserlerden, bu editörün birinci inceleme için alabileceklerin kimlikleri. */
export async function findClaimable(editorId: string, works: { id: string }[]): Promise<Set<string>> {
  const claimable = await db().work.findMany({
    where: { AND: [poolOf.first(editorId), { id: { in: works.map(({ id }) => id) } }] },
    select: { id: true },
  });
  return new Set(claimable.map(({ id }) => id));
}

/** Menü satırlarının yanındaki sayılar. */
export async function getEditorCounts(editorId: string): Promise<Record<string, number>> {
  const activeReviews = (stage: "first" | "second") =>
    db().editorReviewAssignment.count({ where: { editorId, stage, status: { in: ["assigned", "in_progress"] } } });

  const [pool, requests, first, second, unread] = await Promise.all([
    db().work.count({ where: { OR: [poolOf.first(editorId), poolOf.second(editorId)] } }),
    db().publisherEditorRequest.count({
      where: { OR: [{ assignedEditorId: null, status: "waiting" }, { assignedEditorId: editorId, status: "in_progress" }] },
    }),
    activeReviews("first"),
    activeReviews("second"),
    countUnread(editorId),
  ]);
  return {
    "/editor/talepler": pool,
    "/editor/yayinevi-talepleri": requests,
    [reviewPaths.first]: first,
    [reviewPaths.second]: second,
    "/editor/bildirimler": unread,
  };
}
