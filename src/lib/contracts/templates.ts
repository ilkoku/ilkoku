import type { UserRole } from "@/generated/prisma/client";

/** `soft`: yalnız kaynak olarak saklanan metin; gönderilemez, çalışma kopyası çıkarılır. */
export type TemplateStatus = "soft" | "draft" | "review" | "approved" | "active";
export type TargetRole = UserRole | "any";

export const templateSteps = ["draft", "review", "approved", "active"] as const satisfies TemplateStatus[];

type Transition = { from: TemplateStatus[]; to: TemplateStatus };

/** Onay ayrı bir işlemdir; notuyla birlikte kaydedilir. */
export const transitions = {
  submit: { from: ["draft"], to: "review" },
  withdraw: { from: ["review", "approved"], to: "draft" },
  activate: { from: ["approved"], to: "active" },
  deactivate: { from: ["active"], to: "approved" },
} satisfies Record<string, Transition>;

export type TransitionName = keyof typeof transitions;

export const sourceCodePrefix = "SOFT_";
export const workingCodePrefix = "LIB_";

export const isForRole = (targetRole: string, role: UserRole) => targetRole === "any" || targetRole === role;

export type TemplateValues = { ad_soyad: string; eposta: string; rol: string; tarih: string; eser: string };

const fieldNames = ["ad_soyad", "eposta", "rol", "tarih", "eser"] satisfies (keyof TemplateValues)[];

/** Gönderilirken doldurulamayacak alanlar; yazım hatası olan alan üyeye ham haliyle giderdi. */
export const unknownFields = (body: string) =>
  [...body.matchAll(/\{\{([^{}]*)\}\}/g)]
    .filter(([, name]) => !fieldNames.some((known) => known === name))
    .map(([field]) => field);

/** Metindeki {{alan}} yerlerini doldurur. */
export const fillTemplate = (body: string, values: TemplateValues) =>
  body.replace(/\{\{(\w+)\}\}/g, (field, name: string) =>
    Object.hasOwn(values, name) ? values[name as keyof TemplateValues] : field,
  );
