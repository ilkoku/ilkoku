"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { ratesPage, taxReviewPage } from "@/content/admin/finance";
import { parsePrice } from "@/lib/commerce/money";
import type { FormState } from "@/server/account/actions";
import { check, dayField, emptyToNull, idField, requireConfirmation, submit, text } from "@/server/form";

import { recordRate, recordTaxReview, type RateScope } from "./writer-finance";

const highestRate = 9000;
const scopeSchema = z.object({ authorId: idField, workId: idField.nullable() });

/** "15,00" yazısını on binde bire çevirir; oran da para gibi iki ondalıklıdır. */
const rateField = z
  .string()
  .transform(parsePrice)
  .refine((points): points is number => points !== null && points <= highestRate, ratesPage.errors.rate);

const changeRate = (scope: RateScope, readPoints: () => number | null) =>
  submit(ratesPage.saved, async () => {
    await recordRate(check(scopeSchema, scope), readPoints());
    refresh();
  });

export const saveRateAction = async (scope: RateScope, _: FormState, form: FormData): Promise<FormState> =>
  changeRate(scope, () => check(rateField, text(form, "rate")));

export const resetRateAction = async (scope: RateScope): Promise<FormState> => changeRate(scope, () => null);

const { errors, form: formTexts } = taxReviewPage;

const taxReviewSchema = z
  .object({
    documentKind: z.enum(["commercial_invoice", "self_employed_receipt", "gvk18_expense_receipt"], errors.choice),
    decision: z.enum(["verified", "needs_revision", "revoked"], errors.choice),
    evidenceReference: z.preprocess(
      emptyToNull,
      z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z0-9][A-Z0-9_-]{4,63}$/, errors.reference)
        .nullable(),
    ),
    validUntil: dayField("23:59:59", errors.validUntil),
  })
  .superRefine(({ decision, evidenceReference, validUntil }, context) => {
    const fail = (message: string) => context.addIssue({ code: "custom", message });
    if (decision !== "verified") {
      if (validUntil) fail(errors.noValidUntil);
      return;
    }
    if (!evidenceReference) fail(errors.missingReference);
    if (!validUntil || validUntil <= new Date()) fail(errors.validUntil);
  });

export const recordTaxReviewAction = async (authorId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(formTexts.saved, async () => {
    const review = check(taxReviewSchema, Object.fromEntries(form));
    if (review.decision === "verified") requireConfirmation(form, errors.unconfirmed);
    await recordTaxReview(check(idField, authorId), review);
    refresh();
  });
