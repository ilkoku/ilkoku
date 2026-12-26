"use server";

import { refresh, revalidatePath } from "next/cache";
import { z } from "zod";

import { billingPage, couponsPage, workSalePage } from "@/content/commerce";
import { parsePrice } from "@/lib/commerce/money";
import { isTaxNumber } from "@/lib/commerce/tax-number";
import type { FormState } from "@/server/account/actions";
import { AccountError } from "@/server/account/error";
import { getVisitor } from "@/server/account/request";
import { getActingWriter } from "@/server/writer/access";
import { attempt, check, idField, submit, text } from "@/server/form";

import { acceptAgreement } from "./agreement";
import { saveBilling } from "./billing";
import { couponTerms } from "./coupon-terms";
import { createCoupon, setCouponActive } from "./coupons";
import { confirmSale, saveAccessPlan, saveSaleModel } from "./writer-sales";

/** Satış ayarı okurun gördüğü eser ve okuma sayfalarını da değiştirir. */
async function changeSale(message: string, run: (authorId: string) => Promise<unknown>): Promise<FormState> {
  const result = await submit(message, async () => {
    await run((await getActingWriter()).id);
  });
  if (result?.status === "success") revalidatePath("/", "layout");
  return result;
}

const readWork = (form: FormData) => idField.parse(form.get("work"));

export async function saveAccessPlanAction(_: FormState, form: FormData): Promise<FormState> {
  const { saved, missing } = workSalePage.access;
  const choice = z.enum(["preview", "locked"], missing);
  return changeSale(saved, (id) => saveAccessPlan(id, readWork(form), (chapter) => check(choice, form.get(chapter))));
}

export async function saveSaleModelAction(_: FormState, form: FormData): Promise<FormState> {
  const { saved, invalid } = workSalePage.model;
  const visitor = await getVisitor();
  return changeSale(saved, (id) =>
    saveSaleModel(
      id,
      readWork(form),
      {
        model: check(z.enum(["free", "paid"], invalid), form.get("model")),
        price: parsePrice(text(form, "price")),
        document: z.enum(["invoicing", "non_invoicing"]).safeParse(form.get("document")).data ?? null,
      },
      visitor,
    ),
  );
}

export async function acceptAgreementAction(_: FormState, form: FormData): Promise<FormState> {
  const { saved, unchecked } = workSalePage.agreement;
  const visitor = await getVisitor();
  return changeSale(saved, async (id) => {
    if (form.get("accepted") !== "on") throw new AccountError(unchecked);
    await acceptAgreement(id, text(form, "document"), visitor);
  });
}

export async function confirmSaleAction(_: FormState, form: FormData): Promise<FormState> {
  const { saved, unchecked } = workSalePage.final;
  const visitor = await getVisitor();
  return changeSale(saved, async (id) => {
    if (form.get("confirmed") !== "on") throw new AccountError(unchecked);
    await confirmSale(id, readWork(form), visitor);
  });
}

export async function createCouponAction(_: FormState, form: FormData): Promise<FormState> {
  const result = await submit(couponsPage.create.saved, async () =>
    createCoupon((await getActingWriter()).id, {
      workId: check(z.uuid(couponsPage.errors.work), form.get("workId")),
      ...check(couponTerms, Object.fromEntries(form)),
    }),
  );
  if (result?.status === "success") refresh();
  return result;
}

export async function setCouponActiveAction(couponId: string, isActive: boolean) {
  const result = await attempt(async () =>
    setCouponActive((await getActingWriter()).id, idField.parse(couponId), z.boolean().parse(isActive)),
  );
  refresh();
  return result;
}

const requiredText = (min: number, max: number) =>
  z.string(billingPage.incomplete).trim().min(min, billingPage.incomplete).max(max, billingPage.incomplete);

const billingSchema = z.discriminatedUnion(
  "invoiceStatus",
  [
    z.object({
      invoiceStatus: z.literal("invoicing"),
      billingName: requiredText(3, 240),
      taxIdentifier: z
        .string(billingPage.incomplete)
        .trim()
        .regex(/^\d{10,11}$/, billingPage.incomplete)
        .refine(isTaxNumber, billingPage.taxNumber),
      taxOffice: requiredText(2, 160),
      billingAddress: requiredText(12, 5000),
    }),
    // Faturasız seçilince eski fatura bilgileri silinir.
    z.object({ invoiceStatus: z.literal("non_invoicing") }).transform((status) => ({
      ...status,
      billingName: null,
      taxIdentifier: null,
      taxOffice: null,
      billingAddress: null,
    })),
  ],
  billingPage.choose,
);

export async function saveBillingAction(_: FormState, form: FormData): Promise<FormState> {
  const result = await submit(billingPage.saved, async () =>
    saveBilling((await getActingWriter()).id, check(billingSchema, Object.fromEntries(form))),
  );
  if (result?.status === "success") refresh();
  return result;
}
