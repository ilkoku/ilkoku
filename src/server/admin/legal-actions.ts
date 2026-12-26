"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { approvalsPage, publishingPage } from "@/content/admin/legal";
import type { FormState } from "@/server/account/actions";
import { check, dayField, emptyToNull, idField, requireConfirmation, submit, text } from "@/server/form";

import { recordLawyerApproval } from "./legal";
import { savePublishingContract, withdrawPublishingContract } from "./publishing-contracts";

const { errors: approvalErrors } = approvalsPage;

const optional = (max: number, message: string) => z.preprocess(emptyToNull, z.string().trim().max(max, message).nullable());

/** Onay kutularının değeri `şablon:sürüm` biçimindedir. */
const templateField = z
  .string()
  .transform((value) => ({ id: value.split(":")[0], version: Number(value.split(":")[1]) }))
  .pipe(z.object({ id: idField, version: z.int().positive() }));

const approvalSchema = z.object({
  lawyer: z.string().trim().min(3, approvalErrors.lawyer).max(220, approvalErrors.lawyer),
  date: dayField("00:00:00", approvalErrors.date)
    .refine((day) => day !== null, approvalErrors.date)
    .refine((day) => day === null || day <= new Date(), approvalErrors.future)
    .transform((day) => day ?? new Date()),
  note: optional(4000, approvalErrors.note),
  templates: z.array(templateField).min(1, approvalErrors.none),
});

export const recordLawyerApprovalAction = async (_: FormState, form: FormData): Promise<FormState> =>
  submit(approvalsPage.form.saved, async () => {
    const approval = check(approvalSchema, { ...Object.fromEntries(form), templates: form.getAll("template") });
    requireConfirmation(form, approvalErrors.unconfirmed);
    await recordLawyerApproval(approval);
    refresh();
  });

const { errors, terms: termTexts, withdraw } = publishingPage;

/** "12,5" ve "12.5" aynı sayıdır, "15.000" on beş bindir; en fazla iki ondalık basamak saklanır. */
const decimal = (max: number, message: string) =>
  z
    .string()
    .trim()
    .transform((value) => value.replace(/\.(?=\d{3}(?!\d))/g, ""))
    .pipe(z.string().regex(/^\d{1,7}([.,]\d{1,2})?$/, message))
    .transform((value) => Number(value.replace(",", ".")))
    .refine((value) => value <= max, message);

const termsSchema = z.object({
  royaltyPercentage: decimal(100, errors.royalty),
  advanceAmount: z.preprocess(emptyToNull, decimal(9_999_999, errors.advance).nullable()),
  rightsPeriodMonths: z.coerce.number(errors.months).int(errors.months).min(1, errors.months).max(600, errors.months),
  territory: z.string().trim().min(2, errors.territory).max(180, errors.territory),
  notes: optional(10_000, errors.notes),
});

const versionField = z.number().int().positive();

/** Formun iki düğmesi vardır: taslağı kaydet ve yazara gönder. */
export const savePublishingContractAction = async (
  submissionId: string,
  version: number | null,
  _: FormState,
  form: FormData,
): Promise<FormState> => {
  const send = text(form, "intent") === "send";
  return submit(send ? termTexts.sent : termTexts.saved, async () => {
    const terms = check(termsSchema, Object.fromEntries(form));
    if (send) requireConfirmation(form, errors.unconfirmed);
    await savePublishingContract(check(idField, submissionId), check(versionField.nullable(), version), terms, { send });
    refresh();
  });
};

export const withdrawPublishingContractAction = async (submissionId: string, version: number): Promise<FormState> =>
  submit(withdraw.saved, async () => {
    await withdrawPublishingContract(check(idField, submissionId), check(versionField, version));
    refresh();
  });
