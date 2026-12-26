"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";

import { deletionPage, removals, restoreMessages } from "@/content/admin/archive";
import { decisionForms, decisionMessages } from "@/content/admin/applications";
import { people } from "@/content/admin/people";
import { commentsPage, workPage } from "@/content/admin/works";
import { archivedKinds, removableKinds, removalWord, type ArchivedKind, type RemovableKind } from "@/lib/admin/records";
import { standardRoles } from "@/lib/admin/roles";
import type { FormState } from "@/server/account/actions";
import { AccountError } from "@/server/account/error";
import { check, idField, requireConfirmation, submit, text } from "@/server/form";
import { post, type Envelope } from "@/server/mail/editor-letters";

import { removeRecord, restoreRecord } from "./archive";
import { approveRequest, rejectRequest, requestCorrection } from "./role-requests";
import { changeUserRole, changeUserStatus } from "./user-control";
import { changeComment } from "./comments";
import { assignReview, returnReview } from "./works";

const statusField = z.enum(["active", "suspended", "disabled"]);

export const changeUserRoleAction = async (userId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(people.roleSaved, async () => {
    const soldWorks = await changeUserRole(check(idField, userId), check(z.enum(standardRoles), text(form, "role")));
    refresh();
    if (soldWorks > 0) return { message: people.soldRole(soldWorks) };
  });

export const changeUserStatusAction = async (userId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(people.statusSaved, async () => {
    const status = check(statusField, text(form, "status"));
    const { soldWorks, envelope } = await changeUserStatus(check(idField, userId), status);
    if (envelope) after(() => post([envelope]));
    refresh();
    if (soldWorks > 0) return { message: people.soldWorks(soldWorks) };
    if (status !== "active") return { message: people.sessionsClosed };
  });

const noteField = z.string().trim().max(2000, decisionMessages.noteTooLong);
const requiredNote = noteField.min(5, decisionMessages.noteRequired);

/** Kararı uygular; başvuranın mektubu yanıt gittikten sonra yollanır. */
const decide = (message: string, form: FormData, run: () => Promise<Envelope | null>) =>
  submit(message, async () => {
    requireConfirmation(form, decisionMessages.unconfirmed);
    const envelope = await run();
    if (envelope) after(() => post([envelope]));
    refresh();
  });

export const approveRequestAction = async (requestId: string, _: FormState, form: FormData): Promise<FormState> =>
  decide(decisionForms.approve.success, form, () =>
    approveRequest(
      check(idField, requestId),
      check(noteField, text(form, "note")) || null,
      text(form, "publisher") ? check(idField, text(form, "publisher")) : null,
    ),
  );

export const requestCorrectionAction = async (requestId: string, _: FormState, form: FormData): Promise<FormState> =>
  decide(decisionForms.correct.success, form, () =>
    requestCorrection(check(idField, requestId), check(requiredNote, text(form, "note"))),
  );

export const rejectRequestAction = async (requestId: string, _: FormState, form: FormData): Promise<FormState> =>
  decide(decisionForms.reject.success, form, () =>
    rejectRequest(check(idField, requestId), check(requiredNote, text(form, "note"))),
  );

export const changeCommentAction = async (commentId: string, status: "visible" | "hidden"): Promise<FormState> =>
  submit(commentsPage.moderation[status].saved, async () => {
    await changeComment(check(idField, commentId), check(z.enum(["visible", "hidden"]), status));
    refresh();
  });

export const returnReviewAction = async (workId: string): Promise<FormState> =>
  submit(workPage.review.released, async () => {
    await returnReview(check(idField, workId));
    refresh();
  });

export const assignReviewAction = async (workId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(workPage.review.assigned, async () => {
    const envelopes = await assignReview(check(idField, workId), check(idField, text(form, "editor")));
    after(() => post(envelopes));
    refresh();
  });

export const restoreRecordAction = async (kind: ArchivedKind, id: string): Promise<FormState> =>
  submit(restoreMessages[kind], async () => {
    const envelope = await restoreRecord(check(z.enum(archivedKinds), kind), check(idField, id));
    if (envelope) after(() => post([envelope]));
    refresh();
  });

export const removeRecordAction = async (
  kind: RemovableKind,
  id: string,
  _: FormState,
  form: FormData,
): Promise<FormState> =>
  submit(removals[kind].success, async () => {
    if (text(form, "confirmation").trim().toLocaleUpperCase("tr") !== removalWord) {
      throw new AccountError(deletionPage.messages.confirmation);
    }
    await removeRecord(check(z.enum(removableKinds), kind), check(idField, id));
    refresh();
  });
