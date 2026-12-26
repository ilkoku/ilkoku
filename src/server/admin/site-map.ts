import "server-only";

import { readdir } from "node:fs/promises";
import path from "node:path";

import { pageNames } from "@/content/admin/page-names";
import { siteAreas, type JourneyStep } from "@/content/admin/site-map";
import { byName } from "@/lib/search-text";
import { db } from "@/server/db";

export async function getJourney(): Promise<Record<JourneyStep, number>> {
  const [members, works, readWorks, comments, reviews, submissions, sales, orders] = await Promise.all([
    db().user.count({ where: { status: "active", deletedAt: null } }),
    db().work.groupBy({ by: ["status"], _count: true }),
    db().readingProgress.groupBy({ by: ["workId"] }),
    db().comment.count({ where: { deletedAt: null } }),
    db().editorReviewAssignment.count({ where: { status: { in: ["assigned", "in_progress"] } } }),
    db().publisherSubmission.count({ where: { status: { in: ["pending", "reviewing"] } } }),
    db().workSaleConfiguration.count({ where: { saleModel: "paid", status: { in: ["ready", "active"] } } }),
    db().order.count({ where: { status: "paid" } }),
  ]);
  const worksIn = (status: string) => works.find((group) => group.status === status)?._count ?? 0;
  return {
    members,
    drafts: worksIn("draft"),
    published: worksIn("published"),
    read: readWorks.length,
    comments,
    reviews,
    submissions,
    sales,
    orders,
  };
}

const appFolder = path.join(/* turbopackIgnore: true */ process.cwd(), "src", "app");

/** Bölüm klasörleri (parantezli) adrese girmez; köşeli parantezli parçalar kayda göre değişir, “…” diye görünür. */
const addressOf = (folder: string) =>
  `/${folder
    .split(path.sep)
    .filter((part) => part && !part.startsWith("("))
    .join("/")}`;

async function getPages(area: string) {
  const files = await readdir(path.join(appFolder, `(${area})`), { recursive: true });
  return files
    .filter((file) => path.basename(file) === "page.tsx")
    .map((file) => addressOf(path.dirname(file) === "." ? "" : path.dirname(file)))
    .sort(byName)
    .map((address) => ({ address: address.replace(/\[[^\]]*\]/g, "…"), isFixed: !address.includes("["), name: pageNames.get(address) ?? null }));
}

/** Liste elle tutulmaz, sitenin sayfa klasörlerinden okunur; klasör sunucuda yoksa boş döner. */
export async function getAreas() {
  try {
    return await Promise.all(
      Object.entries(siteAreas).map(async ([id, area]) => ({ id, ...area, pages: await getPages(id) })),
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
