import "server-only";

import { db } from "@/server/db";

const limit = 5000;

const notices = {
  started: {
    type: "reader_work_editor_review_started",
    title: "Favori eserin editör incelemesine alındı",
    message: (title: string) => `Favorilerindeki "${title}" eseri profesyonel editör incelemesine alındı.`,
  },
  completed: {
    type: "reader_work_editor_review_completed",
    title: "Favori eserin editör incelemesi tamamlandı",
    message: (title: string) => `Favorilerindeki "${title}" eserinin profesyonel editör incelemesi tamamlandı.`,
  },
} as const;

/** Eseri favorileyen okurlara aynı aşamayı bir kez duyurur. */
export async function tellFavoriteReaders(workId: string, step: keyof typeof notices) {
  const { type, title, message } = notices[step];
  const work = await db().work.findUniqueOrThrow({ where: { id: workId }, select: { title: true, authorId: true } });
  const told = await db().notification.findMany({
    where: { type, relatedEntityType: "work", relatedEntityId: workId },
    select: { userId: true },
  });
  const favorites = await db().favorite.findMany({
    where: {
      workId,
      userId: { notIn: [work.authorId, ...told.map(({ userId }) => userId)] },
      user: { is: { deletedAt: null, status: "active" } },
    },
    take: limit,
    select: { userId: true },
  });
  await db().notification.createMany({
    data: favorites.map(({ userId }) => ({
      userId,
      type,
      title,
      message: message(work.title),
      relatedEntityType: "work",
      relatedEntityId: workId,
    })),
  });
}
