import "server-only";

import { z } from "zod";

import { workSalePage } from "@/content/commerce";
import type { AuthorInvoiceStatus } from "@/generated/prisma/client";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import type { Transaction } from "@/server/db";

/** Satışın belgesi: yazarın kendi faturası ya da İlkOku'nun düzenlediği gider pusulası. */
export type SaleDocument = AuthorInvoiceStatus;

const source = "writer_commerce_sale_document_chosen";
const choice = z.object({ document: z.enum(["invoicing", "non_invoicing"]) });

/** Yazarın bu eser için son seçimi. Seçimler denetim kaydında durur; eskileri silinmeden kalır. */
export async function getChosenDocument(database: Transaction, workId: string): Promise<SaleDocument | null> {
  const record = await database.auditLog.findFirst({
    where: { action: "work_status_changed", entityType: "Work", entityId: workId, metadata: { contains: `"${source}"` } },
    orderBy: { createdAt: "desc" },
    select: { metadata: true },
  });
  return record?.metadata ? choice.parse(JSON.parse(record.metadata)).document : null;
}

type NewChoice = { authorId: string; workId: string; document: SaleDocument | null };

export async function chooseDocument(transaction: Transaction, { authorId, workId, document }: NewChoice) {
  const texts = workSalePage.model.document;
  if (!document) throw new AccountError(texts.missing);
  if (document === "invoicing") {
    const billing = await transaction.authorBillingProfile.findUnique({ where: { authorId } });
    if (billing?.invoiceStatus !== "invoicing") throw new AccountError(texts.noBilling);
  }

  const previous = await getChosenDocument(transaction, workId);
  if (previous === document) return;
  await audit(transaction, {
    action: "work_status_changed",
    userId: authorId,
    entity: { type: "Work", id: workId },
    details: { source, previousDocument: previous, document },
  });
}
