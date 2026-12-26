"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";

import { orderDecision, platformCouponsPage, sellersPage } from "@/content/admin/commerce";
import { isTaxNumber } from "@/lib/commerce/tax-number";
import type { FormState } from "@/server/account/actions";
import { couponTerms } from "@/server/commerce/coupon-terms";
import { post, type Envelope } from "@/server/mail/editor-letters";
import { check, dayField, emptyToNull, idField, requireConfirmation, submit, text } from "@/server/form";

import { cancelOrder, refundOrder, rejectRefund } from "./order-decisions";
import { createPlatformCoupon, setPlatformCouponActive } from "./platform-coupons";
import { approveRights, createRightsDraft, createSellerDraft, rejectRights, rejectSeller, revokeSeller, verifySeller } from "./sellers";

const { errors: couponErrors } = platformCouponsPage;

const couponTarget = z.object({
  scope: z.enum(["all_paid_works", "selected_works", "selected_authors"], couponErrors.scope),
  workIds: z.array(idField).max(500),
  authorIds: z.array(idField).max(500),
});

export const createPlatformCouponAction = async (_: FormState, form: FormData): Promise<FormState> =>
  submit(platformCouponsPage.create.saved, async () => {
    const target = check(couponTarget, {
      scope: form.get("scope"),
      workIds: form.getAll("workIds"),
      authorIds: form.getAll("authorIds"),
    });
    await createPlatformCoupon(check(couponTerms, Object.fromEntries(form)), target);
    refresh();
  });

export const setPlatformCouponActiveAction = async (couponId: string, isActive: boolean): Promise<FormState> =>
  submit(platformCouponsPage.changed, async () => {
    await setPlatformCouponActive(check(idField, couponId), check(z.boolean(), isActive));
    refresh();
  });

const { draft, identity, rights, approval, current, errors } = sellersPage;

const required = (min: number, max: number) => z.string().trim().min(min, errors.incomplete).max(max, errors.incomplete);
const optional = (max: number) => z.preprocess(emptyToNull, z.string().trim().max(max, errors.incomplete).nullable());
const evidenceField = z.url({ protocol: /^https$/, error: errors.evidence });
const noteField = z.string().trim().min(25, errors.note).max(1000, errors.note);

/** Yazarın mektubu yanıt gittikten sonra yollanır. */
const tell = (envelope: Envelope) => after(() => post([envelope]));

const sellerSchema = z.object({
  kind: z.enum(["individual", "organization"], errors.incomplete),
  ownerUserId: z.uuid(errors.author),
  legalName: required(3, 240),
  taxIdentifier: z.string().trim().refine(isTaxNumber, errors.taxIdentifier),
  taxOffice: optional(160),
  legalAddress: required(12, 5000),
  contactEmail: z.email(errors.incomplete).max(320, errors.incomplete),
  contactPhone: optional(32),
});

export const createSellerDraftAction = async (_: FormState, form: FormData): Promise<FormState> =>
  submit(draft.saved, async () => {
    await createSellerDraft(check(sellerSchema, Object.fromEntries(form)));
    refresh();
  });

export const verifySellerAction = async (partyId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(identity.saved, async () => {
    requireConfirmation(form, errors.unconfirmed);
    await verifySeller(check(idField, partyId), {
      evidenceUrl: check(evidenceField, form.get("evidenceUrl")),
      reviewNote: check(noteField, text(form, "note")),
    });
    refresh();
  });

/** İncelemesi olumsuz biten kaydı kapatır; yazar doğru bilgiyle yeniden kaydedilebilir. */
export const rejectSellerAction = async (partyId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(identity.rejected, async () => {
    const envelope = await rejectSeller(check(idField, partyId), check(noteField, text(form, "note")));
    if (envelope) tell(envelope);
    refresh();
  });

export const rejectRightsAction = async (rightsId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(approval.rejected, async () => {
    tell(await rejectRights(check(idField, rightsId), check(noteField, text(form, "note"))));
    refresh();
  });

const rightsSchema = z.object({
  pair: z
    .string(errors.rights)
    .transform((pair) => pair.split(":"))
    .pipe(z.tuple([z.uuid(errors.rights), z.uuid(errors.rights)], errors.rights)),
  evidenceUrl: evidenceField,
  document: z.string().trim().min(80, errors.document).max(20_000, errors.document),
  validUntil: dayField("23:59:59", errors.validUntil).refine((date) => !date || date > new Date(), errors.validUntil),
});

export const createRightsDraftAction = async (_: FormState, form: FormData): Promise<FormState> =>
  submit(rights.saved, async () => {
    const { pair, ...document } = check(rightsSchema, Object.fromEntries(form));
    const [workId, legalPartyId] = pair;
    await createRightsDraft({ workId, legalPartyId, ...document });
    refresh();
  });

export const approveRightsAction = async (rightsId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(approval.saved, async () => {
    requireConfirmation(form, errors.unconfirmed);
    tell(await approveRights(check(idField, rightsId), check(noteField, text(form, "note"))));
    refresh();
  });

export const revokeSellerAction = async (assignmentId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(current.saved, async () => {
    requireConfirmation(form, errors.unconfirmed);
    tell(await revokeSeller(check(idField, assignmentId), check(noteField, text(form, "note"))));
    refresh();
  });

const orderReason = z.string().trim().min(5, orderDecision.errors.note).max(300, orderDecision.errors.note);
const orderNote = z.preprocess(emptyToNull, z.string().trim().max(300, orderDecision.errors.note).nullable());

/** Onaylanmış sipariş kararını uygular ve okurun mektubunu yollar. */
const decideOrder = (message: string, form: FormData, run: () => Promise<Envelope | null>) =>
  submit(message, async () => {
    requireConfirmation(form, orderDecision.errors.unconfirmed);
    const envelope = await run();
    if (envelope) tell(envelope);
    refresh();
  });

export const cancelOrderAction = async (orderId: string, _: FormState, form: FormData): Promise<FormState> =>
  decideOrder(orderDecision.cancel.saved, form, () =>
    cancelOrder(check(idField, orderId), check(orderNote, text(form, "note"))),
  );

export const refundOrderAction = async (orderId: string, _: FormState, form: FormData): Promise<FormState> =>
  decideOrder(orderDecision.refund.saved, form, () =>
    refundOrder(check(idField, orderId), check(orderReason, text(form, "note"))),
  );

export const rejectRefundAction = async (orderId: string, _: FormState, form: FormData): Promise<FormState> =>
  decideOrder(orderDecision.reject.saved, form, () =>
    rejectRefund(check(idField, orderId), check(orderReason, text(form, "note"))),
  );
