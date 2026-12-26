import "server-only";

import { commentsPage } from "@/content/admin/works";
import { isReportReason, reportReasons } from "@/lib/reading/report-reasons";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";
import { reportSource } from "@/server/reading/reports";

import { asAdmin, type AdminWork } from "./access";
import { readMetadata } from "./audit-label";

async function setStatus({ transaction, adminId }: AdminWork, id: string, status: "visible" | "hidden") {
  const comment = await transaction.comment.findUnique({ where: { id }, select: { publicId: true, status: true } });
  if (!comment) throw new AccountError(commentsPage.moderation.missing);
  await transaction.comment.update({
    where: { id },
    data: status === "visible" ? { status, deletedAt: null } : { status },
  });
  await audit(transaction, {
    action: "comment_status_changed",
    userId: adminId,
    entity: { type: "Comment", id },
    details: { source: "admin_comment_center", oldStatus: comment.status, newStatus: status, publicId: comment.publicId },
  });
}

/** Yorumu okurlardan gizler ya da yeniden gösterir; kayıt silinmez. */
export const changeComment = (id: string, status: "visible" | "hidden") => asAdmin((work) => setStatus(work, id, status));

export const showComment = (work: AdminWork, id: string) => setStatus(work, id, "visible");

/** Yorumların üyelerce bildirilme nedenleri. */
export async function getReports(commentIds: string[]) {
  const records = await db().auditLog.findMany({
    where: { action: "comment_status_changed", entityType: "Comment", entityId: { in: commentIds } },
    select: { entityId: true, metadata: true },
  });
  const reports = new Map<string, string[]>();
  for (const { entityId, metadata } of records) {
    const { source, reason } = readMetadata(metadata);
    if (!entityId || source !== reportSource || !isReportReason(reason)) continue;
    reports.set(entityId, [...(reports.get(entityId) ?? []), reportReasons[reason]]);
  }
  return reports;
}
