"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { contractPaths, contractsOverview, sentContractPage, targetRole, templatePage } from "@/content/admin/contracts";
import { sourceCodePrefix, transitions, unknownFields, type TargetRole, type TransitionName } from "@/lib/contracts/templates";
import type { FormState } from "@/server/account/actions";
import { attempt, check, emptyToNull, idField, requireConfirmation, submit, text } from "@/server/form";

import { approveTemplate, copySource, createTemplate, deleteTemplate, moveTemplate, updateTemplate } from "./contract-templates";
import { cancelContract, remindContract, sendContract } from "./contracts";

const optional = (max: number, message: string) => z.preprocess(emptyToNull, z.string().trim().max(max, message).nullable());

/** Yeni kaydı oluşturup sayfasını açar. */
async function createAndOpen(path: string, run: () => Promise<string>): Promise<FormState> {
  const result = await attempt(run);
  if (!result.ok) return { status: "error", message: result.message };
  redirect(`${path}/${result.value}`);
}

const { errors: sendErrors } = contractsOverview;
const dispatchSchema = z.object({
  recipientId: z.uuid(sendErrors.recipient),
  templateId: z.uuid(sendErrors.template),
  workId: z.preprocess(emptyToNull, z.uuid(sendErrors.work).nullable()),
  note: optional(5000, sendErrors.note),
});

export const sendContractAction = async (_: FormState, form: FormData): Promise<FormState> =>
  createAndOpen(contractPaths.contracts, async () => {
    requireConfirmation(form, sendErrors.unconfirmed);
    return sendContract(check(dispatchSchema, Object.fromEntries(form)));
  });

const { errors: contractErrors, reminder, cancel } = sentContractPage;

export const remindContractAction = async (contractId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(reminder.sent, async () => {
    requireConfirmation(form, contractErrors.unconfirmed);
    const isSent = await remindContract(check(idField, contractId));
    refresh();
    if (!isSent) return { message: reminder.partial };
  });

export const cancelContractAction = async (contractId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(cancel.saved, async () => {
    requireConfirmation(form, contractErrors.unconfirmed);
    await cancelContract(check(idField, contractId), check(optional(1000, contractErrors.reason), form.get("note")));
    refresh();
  });

const { errors, form: formTexts } = templatePage;
const versionField = z.number().int().positive();

const templateSchema = z.object({
  title: z.string().trim().min(1, errors.title).max(220, errors.title),
  description: optional(500, errors.description),
  targetRole: z.enum(Object.keys(targetRole) as TargetRole[], errors.role),
  // Tarayıcı satır sonlarını \r\n olarak yollar; metin tek biçimde saklanır.
  body: z
    .string()
    .transform((body) => body.replaceAll("\r\n", "\n").trim())
    .pipe(z.string().min(1, errors.body).max(100_000, errors.body))
    .superRefine((body, context) => {
      const fields = unknownFields(body);
      if (fields.length > 0) context.addIssue({ code: "custom", message: errors.fields(fields.join(", ")) });
    }),
});

const codeField = z
  .string()
  .trim()
  .regex(/^[A-Z][A-Z0-9_]{2,119}$/, errors.code)
  .refine((code) => !code.startsWith(sourceCodePrefix), errors.reserved);

export const createTemplateAction = async (_: FormState, form: FormData): Promise<FormState> =>
  createAndOpen(contractPaths.templates, async () => {
    const code = check(codeField, text(form, "code"));
    return createTemplate({ ...check(templateSchema, Object.fromEntries(form)), code });
  });

export const copySourceAction = async (sourceId: string): Promise<FormState> =>
  createAndOpen(contractPaths.templates, () => copySource(check(idField, sourceId)));

export const updateTemplateAction = async (
  templateId: string,
  version: number,
  _: FormState,
  form: FormData,
): Promise<FormState> =>
  submit(formTexts.saved, async () => {
    const texts = check(templateSchema, Object.fromEntries(form));
    const isChanged = await updateTemplate(check(idField, templateId), check(versionField, version), texts);
    if (!isChanged) return { message: formTexts.unchanged };
    refresh();
  });

export const moveTemplateAction = async (templateId: string, version: number, name: TransitionName): Promise<FormState> =>
  submit(templatePage.changed[name] ?? "", async () => {
    const transition = check(z.enum(Object.keys(transitions) as TransitionName[]), name);
    await moveTemplate(check(idField, templateId), check(versionField, version), transition);
    refresh();
  });

export async function deleteTemplateAction(templateId: string, version: number): Promise<FormState> {
  const result = await submit("", () => deleteTemplate(check(idField, templateId), check(versionField, version)));
  if (result?.status === "success") redirect(contractPaths.templates);
  return result;
}

const approvalNote = z.string().trim().min(10, errors.note).max(5000, errors.note).nullable();

export const approveTemplateAction = async (
  templateId: string,
  version: number,
  _: FormState,
  form: FormData,
): Promise<FormState> =>
  submit(templatePage.approval.saved, async () => {
    requireConfirmation(form, errors.unconfirmed);
    // Sürüm daha önce onaylandıysa formda not alanı yoktur.
    const note = check(approvalNote, form.get("note"));
    await approveTemplate(check(idField, templateId), check(versionField, version), note);
    refresh();
  });
