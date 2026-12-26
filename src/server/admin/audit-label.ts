import { auditFields, auditValues } from "@/content/admin/audit";
import { auditActions, auditSources } from "@/content/admin/labels";
import type { AuditAction } from "@/generated/prisma/client";

export function readMetadata(metadata: string | null): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(metadata ?? "{}");
    return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export const actionLabel = (action: AuditAction, { source }: Record<string, unknown>) =>
  (typeof source === "string" ? auditSources[source] : undefined) ?? auditActions[action];

const readValue = (value: unknown): string => {
  if (Array.isArray(value)) return value.map(readValue).join(", ");
  if (typeof value === "boolean") return value ? "Evet" : "Hayır";
  return auditValues[String(value)] ?? String(value);
};

/** Kaydın gösterilebilir ayrıntıları; listede adı olmayan alanlar yönetim ekranına hiç çıkmaz. */
export const auditDetails = (metadata: Record<string, unknown>) =>
  Object.entries(auditFields).flatMap(([field, label]) =>
    metadata[field] === undefined || metadata[field] === null || metadata[field] === ""
      ? []
      : [{ label, value: readValue(metadata[field]) }],
  );
