import "server-only";

import { readingPage } from "@/content/reader";
import type { ReportReason } from "@/lib/reading/report-reasons";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";
import { visibleComment, visibleWork } from "@/server/reader/visible";

const { report: texts } = readingPage.comments;

/** Bildirimin denetim kaydındaki kaynağı; yönetimin kendi kararlarından bununla ayrılır. */
export const reportSource = "member_report";

/** Yorumu yönetimin önüne koyar. Bir üye aynı yorumu bir kez bildirir; yorum karar verilene kadar görünür. */
export const reportComment = (userId: string, id: string, reason: ReportReason) =>
  db().$transaction(async (transaction) => {
    // Aynı üye iki sekmeden bildirirse ikincisi ilk kaydı görür.
    await transaction.$queryRaw`SELECT id FROM Comment WHERE id = ${id} FOR UPDATE`;
    const comment = await transaction.comment.findFirst({
      where: { ...visibleComment, id, work: { is: visibleWork(true) } },
      select: { publicId: true, status: true, userId: true },
    });
    if (!comment) throw new AccountError(texts.unavailable);
    if (comment.userId === userId) throw new AccountError(texts.own);

    const entity = { type: "Comment", id };
    const reported = await transaction.auditLog.count({
      where: { action: "comment_status_changed", actorId: userId, entityType: entity.type, entityId: id },
    });
    if (reported > 0) throw new AccountError(texts.repeated);

    await transaction.comment.update({ where: { id }, data: { status: "reported" } });
    await audit(transaction, {
      action: "comment_status_changed",
      userId,
      entity,
      details: { source: reportSource, reason, oldStatus: comment.status, newStatus: "reported", publicId: comment.publicId },
    });
  });
