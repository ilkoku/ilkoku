import "server-only";

import { approvalsPage as page } from "@/content/admin/legal";
import type { TemplateStatus } from "@/lib/contracts/templates";
import { shortDate } from "@/lib/format";
import { AccountError } from "@/server/account/error";
import { membershipAgreementCode } from "@/server/account/register";
import { authorAgreementCode } from "@/server/commerce/agreement";
import { isPlaceholder, readerTermsCode } from "@/server/contracts/reader-terms";
import { db, isDuplicate } from "@/server/db";

import { asAdmin } from "./access";

const evidenceType = "legal_review";
const recordLimit = 200;

/** Çalışma şablonları ve geçerli sürümlerinde hukukçu onayı olup olmadığı; kaynak taslaklar sayılmaz. */
export async function getLegalTemplates() {
  const [templates, approvals] = await Promise.all([
    db().contractTemplate.findMany({ where: { lifecycleStatus: { not: "soft" } }, orderBy: { title: "asc" } }),
    db().contractTemplateReviewEvidence.findMany({
      where: { evidenceType },
      select: { templateId: true, templateVersion: true },
    }),
  ]);
  const approved = new Set(approvals.map(({ templateId, templateVersion }) => `${templateId}:${templateVersion}`));
  return templates.map(({ body, lifecycleStatus, ...template }) => ({
    ...template,
    lifecycleStatus: lifecycleStatus as TemplateStatus,
    isPlaceholder: template.code === readerTermsCode && isPlaceholder(body),
    hasLawyer: approved.has(`${template.id}:${template.version}`),
  }));
}

export type LegalTemplate = Awaited<ReturnType<typeof getLegalTemplates>>[number];

/** Üyeliğin ve satışın dayandığı üç metin; kaydı olmayan boş döner. */
export function coreTexts(templates: LegalTemplate[]) {
  const byCode = (code: string) => templates.find((template) => template.code === code) ?? null;
  return {
    membership: byCode(membershipAgreementCode),
    writer: byCode(authorAgreementCode),
    reader: byCode(readerTermsCode),
  };
}

/** Kaydedilmiş hukukçu onayları, metinlerinin adıyla. */
export async function getLawyerApprovals() {
  const approvals = await db().contractTemplateReviewEvidence.findMany({
    where: { evidenceType },
    orderBy: { createdAt: "desc" },
    take: recordLimit,
  });
  const templates = await db().contractTemplate.findMany({
    where: { id: { in: approvals.map(({ templateId }) => templateId) } },
    select: { id: true, title: true },
  });
  const titles = new Map(templates.map(({ id, title }) => [id, title]));
  return approvals.map((approval) => ({ ...approval, title: titles.get(approval.templateId) ?? "—" }));
}

export type LawyerApproval = {
  lawyer: string;
  date: Date;
  note: string | null;
  /** Yöneticinin ekranda gördüğü sürümler; metin bu arada değiştiyse onay yazılmaz. */
  templates: { id: string; version: number }[];
};

export async function recordLawyerApproval({ lawyer, date, note, templates }: LawyerApproval) {
  try {
    await asAdmin(async ({ transaction, adminId }) => {
      const current = await transaction.contractTemplate.findMany({
        where: { OR: templates, lifecycleStatus: { not: "soft" } },
        select: { code: true, body: true },
      });
      const isUnwritten = current.some(({ code, body }) => code === readerTermsCode && isPlaceholder(body));
      if (current.length !== templates.length || isUnwritten) throw new AccountError(page.errors.changed);

      await transaction.contractTemplateReviewEvidence.createMany({
        data: templates.map(({ id, version }) => ({
          templateId: id,
          templateVersion: version,
          evidenceType,
          reviewerLabel: lawyer,
          note: [`Onay tarihi: ${shortDate(date)}.`, note].filter(Boolean).join(" "),
          recordedById: adminId,
        })),
      });
    });
  } catch (error) {
    // Aynı sürümün onayını bu arada başka bir yönetici kaydetti.
    if (isDuplicate(error)) throw new AccountError(page.errors.changed);
    throw error;
  }
}
