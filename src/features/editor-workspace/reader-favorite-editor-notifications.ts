import type { Prisma } from "@/generated/prisma/client";

type Stage = "started" | "completed";

const COPY: Record<
  Stage,
  {
    message: (title: string) => string;
    title: string;
    type:
      | "reader_work_editor_review_started"
      | "reader_work_editor_review_completed";
  }
> = {
  completed: {
    message: (title) =>
      `Favorilerindeki "${title}" eserinin profesyonel editör incelemesi tamamlandı.`,
    title: "Favori eserin editör incelemesi tamamlandı",
    type: "reader_work_editor_review_completed",
  },
  started: {
    message: (title) =>
      `Favorilerindeki "${title}" eseri profesyonel editör incelemesine alındı.`,
    title: "Favori eserin editör incelemesine alındı",
    type: "reader_work_editor_review_started",
  },
};

/**
 * Tells readers who favorited a work that its editor review started or
 * finished. Runs inside the caller's transaction so the notification only
 * exists when the review state change itself committed. Skips the author
 * and readers who already got the same notice for this work.
 */
export async function notifyFavoriteReadersOfEditorReview(
  transaction: Prisma.TransactionClient,
  input: {
    authorId: string;
    stage: Stage;
    workId: string;
    workTitle: string;
  },
) {
  const copy = COPY[input.stage];
  const favorites = await transaction.favorite.findMany({
    where: {
      workId: input.workId,
      userId: { not: input.authorId },
      user: {
        is: {
          deletedAt: null,
          status: "active",
        },
      },
    },
    select: { userId: true },
    take: 5000,
  });

  if (favorites.length === 0) return;

  const recipientIds = favorites.map((favorite) => favorite.userId);
  const existing = await transaction.notification.findMany({
    where: {
      relatedEntityId: input.workId,
      relatedEntityType: "work",
      type: copy.type,
      userId: { in: recipientIds },
    },
    select: { userId: true },
  });
  const alreadyNotified = new Set(existing.map((row) => row.userId));
  const missing = recipientIds.filter((id) => !alreadyNotified.has(id));

  if (missing.length === 0) return;

  await transaction.notification.createMany({
    data: missing.map((userId) => ({
      message: copy.message(input.workTitle),
      relatedEntityId: input.workId,
      relatedEntityType: "work",
      title: copy.title,
      type: copy.type,
      userId,
    })),
  });
}
