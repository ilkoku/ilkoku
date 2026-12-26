import "server-only";

import { paginate } from "@/server/admin/paging";
import { db } from "@/server/db";

import { customPageId, describeText } from "./text-list";
import { pageKeyOf } from "./texts";

const isText = { page: { contentKey: { startsWith: pageKeyOf("") } } };

/** Siteye geçen değişiklikler, yeniden eskiye. */
export async function getHistory(page = 1, pageSize = 30) {
  const list = await paginate(
    page,
    pageSize,
    () => db().contentRevision.count({ where: isText }),
    (slice) =>
      db().contentRevision.findMany({
        where: isText,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          version: true,
          createdAt: true,
          createdBy: { select: { fullName: true } },
          page: { select: { contentKey: true, title: true } },
        },
        ...slice,
      }),
  );
  return {
    ...list,
    rows: list.rows.map(({ page: { contentKey, title }, ...row }) => ({
      ...row,
      text: describeText(contentKey.slice(pageKeyOf("").length), title),
    })),
  };
}

/** Bir metnin yayın durumu ve son sürümleri. */
export const getTextRecord = (textId: string) =>
  db().contentPage.findUnique({
    where: { contentKey: pageKeyOf(textId) },
    select: {
      status: true,
      publishedAt: true,
      revisions: {
        orderBy: { version: "desc" },
        take: 20,
        select: { id: true, version: true, createdAt: true, createdBy: { select: { fullName: true } } },
      },
    },
  });

export async function getCustomPages() {
  const prefix = pageKeyOf(customPageId(""));
  const pages = await db().contentPage.findMany({
    where: { contentKey: { startsWith: prefix } },
    orderBy: { updatedAt: "desc" },
    select: { id: true, contentKey: true, title: true, status: true, updatedAt: true },
  });
  return pages.map(({ contentKey, ...page }) => ({ ...page, slug: contentKey.slice(prefix.length) }));
}
