import "server-only";

import type { AuditAction } from "@/generated/prisma/client";
import type { Transaction } from "@/server/db";

type AuditEntry = {
  action: AuditAction;
  userId: string;
  /** İşlemin konusu üyenin kendisi değilse (ör. rol başvurusu). */
  entity?: { type: string; id: string };
  details?: Record<string, unknown>;
  ip?: string | null;
  userAgent?: string | null;
};

/** Güvenlik geçmişine kayıt ekler; asıl işlemle birlikte ya yazılır ya yazılmaz. */
export async function audit(transaction: Transaction, { action, userId, entity, details, ip, userAgent }: AuditEntry) {
  await transaction.auditLog.create({
    data: {
      action,
      actorId: userId,
      entityType: entity?.type ?? "User",
      entityId: entity?.id ?? userId,
      metadata: details && JSON.stringify(details),
      ipAddress: ip,
      userAgent,
    },
  });
}
