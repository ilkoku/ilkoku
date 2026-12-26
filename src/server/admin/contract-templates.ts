import "server-only";

import { randomUUID } from "node:crypto";

import { templatePage as page, type templateFilters } from "@/content/admin/contracts";
import type { Prisma } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import {
  sourceCodePrefix,
  transitions,
  unknownFields,
  workingCodePrefix,
  type TargetRole,
  type TemplateStatus,
  type TransitionName,
} from "@/lib/contracts/templates";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { membershipAgreementCode } from "@/server/account/register";
import { isPlaceholder, readerTermsCode } from "@/server/contracts/reader-terms";
import { db, isDuplicate, type Transaction } from "@/server/db";
import { authorName } from "@/server/reader/visible";

import { asAdmin } from "./access";
import { paginate } from "./paging";

const pageSize = 30;
const names = { displayName: true, fullName: true } as const;

/** Veritabanındaki metin sütunları, denetim kuralı sayesinde yalnız bu değerleri taşır. */
const typed = <Row extends { lifecycleStatus: string; targetRole: string }>(row: Row) => ({
  ...row,
  lifecycleStatus: row.lifecycleStatus as TemplateStatus,
  targetRole: row.targetRole as TargetRole,
});

const isLocked = ({ code, body }: { code: string; body: string }) => code === readerTermsCode && isPlaceholder(body);

export async function countTemplates() {
  const groups = await db().contractTemplate.groupBy({
    by: ["lifecycleStatus"],
    where: { lifecycleStatus: { not: "soft" } },
    _count: true,
  });
  const counts = new Map(groups.map(({ lifecycleStatus, _count }) => [lifecycleStatus, _count]));
  return (status: TemplateStatus) => counts.get(status) ?? 0;
}

export async function getTemplates({ durum, rol }: FilterValues<typeof templateFilters>, page: number) {
  const where: Prisma.ContractTemplateWhereInput = { lifecycleStatus: durum ?? { not: "soft" }, targetRole: rol };
  const list = await paginate(
    page,
    pageSize,
    () => db().contractTemplate.count({ where }),
    (slice) =>
      db().contractTemplate.findMany({
        where,
        omit: { body: true },
        orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
        ...slice,
      }),
  );
  return { ...list, rows: list.rows.map(typed) };
}

/** Kaynak taslaklar ve varsa her birinin çalışma kopyası. */
export async function getSourceDrafts() {
  const sources = await db().contractTemplate.findMany({
    where: { lifecycleStatus: "soft" },
    select: { id: true, code: true, title: true, targetRole: true, lifecycleStatus: true },
    orderBy: { code: "asc" },
  });
  const copies = await db().contractTemplate.findMany({
    where: { sourceTemplateId: { in: sources.map(({ id }) => id) } },
    select: { id: true, sourceTemplateId: true, lifecycleStatus: true, targetRole: true },
  });
  const copyOf = new Map(copies.map((copy) => [copy.sourceTemplateId, typed(copy)]));
  return sources.map((source) => ({ ...typed(source), copy: copyOf.get(source.id) ?? null }));
}

/** Kaynak taslaklardan çıkan çalışma şablonları, tam metinleriyle. */
export async function getWorkingTemplates() {
  const templates = await db().contractTemplate.findMany({
    where: { code: { startsWith: workingCodePrefix } },
    orderBy: { code: "asc" },
  });
  return templates.map(typed);
}

export async function getTemplate(id: string) {
  const template = await db().contractTemplate.findUnique({ where: { id } });
  if (!template) return null;

  const [evidence, source, copy, approver] = await Promise.all([
    db().contractTemplateReviewEvidence.findMany({ where: { templateId: id }, orderBy: { createdAt: "desc" } }),
    template.sourceTemplateId
      ? db().contractTemplate.findUnique({ where: { id: template.sourceTemplateId }, select: { id: true, title: true } })
      : null,
    db().contractTemplate.findUnique({ where: { sourceTemplateId: id }, select: { id: true } }),
    template.approvedById ? db().user.findUnique({ where: { id: template.approvedById }, select: names }) : null,
  ]);
  return {
    ...typed(template),
    evidence,
    source,
    copyId: copy?.id ?? null,
    approvedBy: approver && authorName(approver),
    isApproved: evidence.some(
      ({ templateVersion, evidenceType }) => templateVersion === template.version && evidenceType === "admin_approval",
    ),
    isRegistration: template.code === membershipAgreementCode,
    isPlaceholder: isLocked(template),
  };
}

export type TemplateTexts = { title: string; description: string | null; targetRole: TargetRole; body: string };

/** Aynı kod ya da aynı kaynaktan ikinci kopya veritabanında engellidir. */
async function create(data: Omit<Prisma.ContractTemplateCreateInput, "id">) {
  const id = randomUUID();
  try {
    await asAdmin(({ transaction, adminId }) =>
      transaction.contractTemplate.create({
        data: { ...data, id, active: false, lifecycleStatus: "draft", createdById: adminId, updatedById: adminId },
      }),
    );
  } catch (error) {
    if (isDuplicate(error)) throw new AccountError(page.errors.taken);
    throw error;
  }
  return id;
}

export const createTemplate = (texts: TemplateTexts & { code: string }) => create(texts);

export async function copySource(sourceId: string) {
  const source = await db().contractTemplate.findFirst({ where: { id: sourceId, lifecycleStatus: "soft" } });
  if (!source) throw new AccountError(page.errors.notFound);
  const { code, title, targetRole, body } = source;
  return create({
    code: workingCodePrefix + code.slice(sourceCodePrefix.length),
    title: title.replace(/\s+Taslağı$/, ""),
    description: page.source.description(code),
    targetRole,
    body,
    sourceTemplateId: sourceId,
  });
}

/** Şablonu kilitler; yöneticinin ekranındaki sürüm eskidiyse işlem yapılmaz. */
async function lockTemplate(transaction: Transaction, id: string, version: number) {
  await transaction.$queryRaw`SELECT id FROM ContractTemplate WHERE id = ${id} FOR UPDATE`;
  const template = await transaction.contractTemplate.findUnique({ where: { id } });
  if (!template) throw new AccountError(page.errors.notFound);
  if (template.version !== version) throw new AccountError(page.errors.changed);
  return typed(template);
}

const noApproval = { approvedById: null, approvedAt: null, activatedAt: null } as const;
const plain = (text: string) => text.replaceAll("\r\n", "\n").trim();

/** Değişen şablonun sürümü artar; onaylı ya da yürürlükteyse yeniden incelemeye döner. Değişiklik olduysa `true`. */
export const updateTemplate = (id: string, version: number, texts: TemplateTexts) =>
  asAdmin(async ({ transaction, adminId }) => {
    const template = await lockTemplate(transaction, id, version);
    const isSame =
      template.title === texts.title &&
      template.description === texts.description &&
      template.targetRole === texts.targetRole &&
      plain(template.body) === texts.body;
    if (isSame) return false;

    const { lifecycleStatus } = template;
    await transaction.contractTemplate.update({
      where: { id },
      data: {
        ...texts,
        ...noApproval,
        version: version + 1,
        active: false,
        lifecycleStatus: lifecycleStatus === "approved" || lifecycleStatus === "active" ? "review" : lifecycleStatus,
        updatedById: adminId,
        updatedAt: new Date(),
      },
    });
    return true;
  });

export const moveTemplate = (id: string, version: number, name: TransitionName) =>
  asAdmin(async ({ transaction, adminId }) => {
    const template = await lockTemplate(transaction, id, version);
    const { from, to } = transitions[name];
    if (!from.some((status) => status === template.lifecycleStatus)) throw new AccountError(page.errors.transition);
    if (to === "active" && isLocked(template)) throw new AccountError(page.placeholder);
    const unknown = to === "active" ? unknownFields(template.body) : [];
    if (unknown.length > 0) throw new AccountError(page.errors.fields(unknown.join(", ")));

    const now = new Date();
    await transaction.contractTemplate.update({
      where: { id },
      data: {
        ...(to === "draft" ? noApproval : {}),
        ...(to === "active" ? { activatedAt: now } : {}),
        lifecycleStatus: to,
        active: to === "active",
        updatedById: adminId,
        updatedAt: now,
      },
    });
  });

/** Yöneticinin açtığı, hiç onaylanmamış ve gönderilmemiş taslağı siler; sitenin kendi şablonları kalır. */
export const deleteTemplate = (id: string, version: number) =>
  asAdmin(async ({ transaction, adminId }) => {
    const { code, lifecycleStatus, createdById } = await lockTemplate(transaction, id, version);
    const evidence = await transaction.contractTemplateReviewEvidence.count({ where: { templateId: id } });
    const contracts = await transaction.userContract.count({ where: { templateId: id } });
    if (!createdById || lifecycleStatus !== "draft" || evidence > 0 || contracts > 0) throw new AccountError(page.remove.refused);
    await transaction.contractTemplate.delete({ where: { id } });
    await audit(transaction, {
      action: "work_status_changed",
      userId: adminId,
      entity: { type: "ContractTemplate", id },
      details: { source: "admin_template_deleted", code },
    });
  });

/** Sürümü onaylar. Aynı sürüm daha önce onaylandıysa ilk onayın notu korunur, yenisi istenmez. */
export const approveTemplate = (id: string, version: number, note: string | null) =>
  asAdmin(async ({ transaction, adminId }) => {
    const template = await lockTemplate(transaction, id, version);
    if (template.lifecycleStatus !== "review") throw new AccountError(page.errors.transition);
    if (isLocked(template)) throw new AccountError(page.placeholder);

    const approval = { templateId: id, templateVersion: version, evidenceType: "admin_approval" } as const;
    if ((await transaction.contractTemplateReviewEvidence.count({ where: approval })) === 0) {
      if (note === null) throw new AccountError(page.errors.note);
      const admin = await transaction.user.findUniqueOrThrow({ where: { id: adminId }, select: names });
      await transaction.contractTemplateReviewEvidence.create({
        data: { ...approval, note, reviewerLabel: authorName(admin), recordedById: adminId },
      });
    }

    const now = new Date();
    await transaction.contractTemplate.update({
      where: { id },
      data: { lifecycleStatus: "approved", approvedById: adminId, approvedAt: now, updatedById: adminId, updatedAt: now },
    });
  });
