import "server-only";

import type { auditSources } from "@/content/admin/labels";
import { audit } from "@/server/account/audit";
import { db } from "@/server/db";

type ContentStep = Extract<keyof typeof auditSources, string>;

/** İçerik alanında yapılan işi yönetimin işlem kayıtlarına yazar. */
export const logContent = (userId: string, source: ContentStep, type: string, id: string, details: Record<string, unknown> = {}) =>
  audit(db(), { action: "work_status_changed", userId, entity: { type, id: id.slice(0, 64) }, details: { source, ...details } });
