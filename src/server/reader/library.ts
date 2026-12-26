import "server-only";

import { db } from "@/server/db";

import { authorName, readableWork } from "./visible";

/** Satın alınan ya da kampanyayla erişim verilen eserler; yayından kalkan eserin adresi boş döner. */
export async function getLibrary(readerId: string) {
  const entitlements = await db().workEntitlement.findMany({
    where: { readerId, status: "active" },
    orderBy: { grantedAt: "desc" },
    select: {
      id: true,
      source: true,
      grantedAt: true,
      work: {
        select: {
          id: true,
          slug: true,
          title: true,
          coverUrl: true,
          author: { select: { displayName: true, fullName: true } },
        },
      },
    },
  });
  const open = await db().work.findMany({
    where: { AND: [readableWork({ id: readerId, canReadAdult: true }), { id: { in: entitlements.map(({ work }) => work.id) } }] },
    select: { id: true },
  });
  const openIds = new Set(open.map(({ id }) => id));

  return entitlements.map(({ id, source, grantedAt, work }) => ({
    id,
    title: work.title,
    coverUrl: work.coverUrl,
    author: authorName(work.author),
    isPurchase: source === "purchase",
    grantedAt: grantedAt.toISOString(),
    slug: openIds.has(work.id) ? work.slug : null,
  }));
}
