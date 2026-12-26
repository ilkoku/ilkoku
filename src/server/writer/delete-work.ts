import "server-only";

import { worksDesk } from "@/content/writer";
import type { Prisma } from "@/generated/prisma/client";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";

import { completionNamespace } from "./completion";
import { removeUnusedCover } from "./covers";
import { lockWork } from "./works";

const none = { none: {} } as const;

/** Okurun, editörün, yayınevinin ya da satışın hiç dokunmadığı eserler. */
const untouchedWork = {
  status: { in: ["draft", "archived"] },
  publishedAt: null,
  chapters: { none: { publishedAt: { not: null } } },
  comments: none,
  favorites: none,
  readingProgress: none,
  editorFeedback: none,
  editorReviewAssignments: none,
  publisherSubmissions: none,
  publisherDiscoveryShares: none,
  publicationConsents: none,
  commerceOrders: none,
  commissionRateEvents: none,
  entitlements: none,
  financialLedgerEntries: none,
  sellerAssignments: none,
  salesAuthorizations: none,
} satisfies Prisma.WorkWhereInput;

/** Yazarın silebileceği eserler. Yayından kalkmış eser taslak görünür; yayımlandığını kaydı söyler. */
export async function findDeletable(database: Transaction, authorId: string, workId?: string): Promise<Set<string>> {
  const works = await database.work.findMany({ where: { ...untouchedWork, authorId, id: workId }, select: { id: true } });
  const ids = works.map(({ id }) => id);
  const published = await database.auditLog.findMany({
    where: { action: "work_published", entityType: "Work", entityId: { in: ids } },
    distinct: ["entityId"],
    select: { entityId: true },
  });
  const contracts = await database.userContract.findMany({
    where: { relatedWorkId: { in: ids } },
    select: { relatedWorkId: true },
  });
  const kept = new Set([...published.map(({ entityId }) => entityId), ...contracts.map((contract) => contract.relatedWorkId)]);
  return new Set(ids.filter((id) => !kept.has(id)));
}

/** Taslağı bölümleri, sayfaları ve kapağıyla siler. Silindiği denetim kaydında kalır. */
export const deleteWork = (authorId: string, workId: string) =>
  db().$transaction(async (transaction) => {
    const { title, publicId, status, coverUrl } = await lockWork(transaction, authorId, workId);
    if (!(await findDeletable(transaction, authorId, workId)).has(workId)) {
      throw new AccountError(worksDesk.remove.unavailable);
    }
    await transaction.siteContent.deleteMany({ where: { namespace: completionNamespace, contentKey: workId } });
    await transaction.work.delete({ where: { id: workId } });
    await removeUnusedCover(transaction, authorId, coverUrl);
    await audit(transaction, {
      action: "work_status_changed",
      userId: authorId,
      entity: { type: "Work", id: workId },
      details: { source: "writer_work_deleted", oldStatus: status, newStatus: "deleted", publicId, title },
    });
  });
