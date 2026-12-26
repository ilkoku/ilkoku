import "server-only";

import type { Completion } from "@/lib/writer/types";
import { db, type Transaction } from "@/server/db";

/* Yazarın "sürüyor / tamamlandı" sözü. Söylemediyse kaydı yoktur ve okura hiçbir şey yazılmaz. */
export const completionNamespace = "work_completion";

const keyOf = (workId: string) => ({ namespace_contentKey: { namespace: completionNamespace, contentKey: workId } });

export async function getCompletion(workId: string): Promise<Completion | null> {
  const record = await db().siteContent.findUnique({ where: keyOf(workId), select: { valueJson: true } });
  if (!record) return null;
  return record.valueJson === JSON.stringify("completed") ? "completed" : "ongoing";
}

export async function saveCompletion(
  transaction: Transaction,
  authorId: string,
  workId: string,
  completion: Completion | null,
) {
  if (!completion) {
    await transaction.siteContent.deleteMany({ where: { namespace: completionNamespace, contentKey: workId } });
    return;
  }
  const data = {
    valueJson: JSON.stringify(completion),
    status: "published",
    publishedAt: new Date(),
    updatedById: authorId,
  } as const;
  await transaction.siteContent.upsert({
    where: keyOf(workId),
    create: { namespace: completionNamespace, contentKey: workId, ...data },
    update: data,
  });
}
