"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { checkoutPage, orderPage, testPaymentPage } from "@/content/checkout";
import { PaymentMethod } from "@/generated/prisma/client";
import { libraryPath, orderPath } from "@/lib/commerce/paths";
import type { FormState } from "@/server/account/actions";
import { AccountError } from "@/server/account/error";
import { getVisitor } from "@/server/account/request";
import { refuseInView } from "@/server/account/role-view";
import { requireActor, requireActorOrSignIn } from "@/server/account/session";
import { notifyContactMessage } from "@/server/site/contact";
import { attempt, check, emptyToNull, idField, submit, text } from "@/server/form";
import { getActingReader } from "@/server/reader/acting";

import { getReaderPayment } from "./reader-orders";
import { testProvider } from "./payment-providers";
import { applyNotice } from "./payments";
import { cancelPendingOrder, purchase } from "./purchase";
import { requestRefund } from "./refund";

const purchaseSchema = z.object({
  slug: z.string().min(1),
  couponCode: z.string().trim().toUpperCase().max(64),
  seenTotal: z.coerce.number().int().min(0),
  seenTerms: z.string(),
  method: z.preprocess(emptyToNull, z.enum(PaymentMethod).nullable()),
});

export async function purchaseAction(_: FormState, form: FormData): Promise<FormState> {
  const result = await attempt(async () => {
    if (form.get("consent") !== "accepted") throw new AccountError(checkoutPage.problems.consent);
    const request = check(purchaseSchema, {
      slug: text(form, "slug"),
      couponCode: text(form, "coupon"),
      seenTotal: text(form, "total"),
      seenTerms: text(form, "terms"),
      method: text(form, "method"),
    });
    return purchase(await getActingReader(), request, await getVisitor());
  });
  if (!result.ok) return { status: "error", message: result.message };
  if ("owned" in result.value) redirect(libraryPath);
  redirect("paymentUrl" in result.value ? result.value.paymentUrl : orderPath(result.value.orderNo));
}

export async function cancelOrderAction(orderNo: string) {
  const result = await attempt(async () => cancelPendingOrder((await getActingReader()).id, check(z.string(), orderNo)));
  if (result.ok) redirect(orderPath(orderNo));
  return result;
}

const reasonField = z.string().trim().min(3, orderPage.cancel.reason).max(500, orderPage.cancel.reason);

export const requestRefundAction = async (orderNo: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(orderPage.cancel.saved, async () => {
    const user = await requireActor();
    await refuseInView(user);
    const message = await requestRefund(user, check(z.string(), orderNo), check(reasonField, text(form, "reason"), "reason"));
    after(() => notifyContactMessage(message));
    revalidatePath(orderPath(orderNo));
  });

const outcomeField = z.enum(["succeeded", "failed", "cancelled"]);

/** Deneme sayfasındaki düğmeler ödeme kuruluşunun bildirimi yerine geçer; yayındaki sitede kayıt bulunamaz. */
export async function finishTestPaymentAction(paymentId: string, form: FormData) {
  await requireActorOrSignIn();
  const reader = await getActingReader();
  const payment = await getReaderPayment(reader.id, check(idField, paymentId));
  if (!payment) return;

  const outcome = check(outcomeField, form.get("outcome"));
  await applyNotice(testProvider.code, {
    transactionId: paymentId,
    amount: payment.amount,
    currency: payment.currency,
    outcome,
    failure: outcome === "failed" ? testPaymentPage.failure : undefined,
  });
  redirect(orderPath(payment.order.orderNo));
}
