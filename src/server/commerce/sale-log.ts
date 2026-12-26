import "server-only";

import { db } from "@/server/db";

const limit = 100;

/** Yazarın yayın modeli değişiklikleri ve yürürlüğe giren onayları, en yenisi önce. */
export async function getSaleLog(authorId: string) {
  const work = { select: { id: true, title: true } } as const;
  const [drafts, consents] = await Promise.all([
    db().workPriceHistory.findMany({ where: { authorId }, orderBy: { changedAt: "desc" }, take: limit, include: { work } }),
    db().workPublicationConsent.findMany({
      where: { authorId },
      orderBy: { confirmedAt: "desc" },
      take: limit,
      include: { work },
    }),
  ]);

  return [
    ...drafts.map(({ id, work, newPrice, changedAt }) => ({
      id,
      work,
      kind: "draft" as const,
      model: newPrice === null ? ("free" as const) : ("paid" as const),
      price: newPrice,
      at: changedAt,
    })),
    ...consents.map(({ id, work, publicationModel, priceAmount, confirmedAt }) => ({
      id,
      work,
      kind: "effective" as const,
      model: publicationModel,
      price: priceAmount,
      at: confirmedAt,
    })),
  ]
    .sort((first, second) => second.at.getTime() - first.at.getTime())
    .slice(0, limit);
}
