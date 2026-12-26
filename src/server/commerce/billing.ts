import "server-only";

import type { AuthorInvoiceStatus } from "@/generated/prisma/client";
import { audit } from "@/server/account/audit";
import { db } from "@/server/db";

export type Billing = {
  invoiceStatus: AuthorInvoiceStatus;
  billingName: string | null;
  taxIdentifier: string | null;
  taxOffice: string | null;
  billingAddress: string | null;
};

export const getBilling = (authorId: string) => db().authorBillingProfile.findUnique({ where: { authorId } });

/** Yazarın kendi beyanı; vergi doğrulaması değildir. */
export const saveBilling = (authorId: string, billing: Billing) =>
  db().$transaction(async (transaction) => {
    const previous = await transaction.authorBillingProfile.findUnique({ where: { authorId } });
    await transaction.authorBillingProfile.upsert({
      where: { authorId },
      create: { authorId, ...billing },
      update: billing,
    });
    await audit(transaction, {
      action: "work_status_changed",
      userId: authorId,
      entity: { type: "AuthorBillingProfile", id: authorId },
      details: {
        source: "writer_invoice_status_self_declaration",
        previousStatus: previous?.invoiceStatus ?? null,
        declaredStatus: billing.invoiceStatus,
      },
    });
  });
