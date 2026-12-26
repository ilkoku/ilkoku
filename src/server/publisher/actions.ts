"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import {
  interestLabels,
  invitationPage,
  offerPanel,
  permissionsPage,
  profilePage,
  publisherPaths,
  requestsPage,
  sharing,
  submissionPage,
  teamPage,
} from "@/content/publisher";
import { interestKinds, type InterestKind } from "@/lib/publisher/interests";
import type { ShareEntity } from "@/lib/publisher/types";
import type { FormState } from "@/server/account/actions";
import { AccountError } from "@/server/account/error";
import { getSession } from "@/server/account/session";
import { attempt, check, idField, submit, text } from "@/server/form";
import { sendLetter } from "@/server/mail/letter";
import {
  decisionLetter,
  interestLetter,
  invitationAcceptedLetter,
  offerLetter,
  shareLetter,
  teamInvitationLetter,
} from "@/server/mail/publisher-letters";

import { getActingMember } from "./access";
import { cancelRequest, createRequest } from "./editor-requests";
import {
  decisionField,
  decisionNoteField,
  internalNoteField,
  memberEmailField,
  offerField,
  permissionField,
  permissionNoteField,
  planSchema,
  requestNoteField,
  seatSchema,
  shareEmailField,
  shareNoteField,
} from "./input";
import { toggleInterest } from "./interests";
import { sendOffer, withdrawOffer } from "./offers";
import { requestPermission, reviewPermission } from "./permission-requests";
import { savePlan } from "./plan";
import { profileSchema, saveProfile } from "./profile";
import { markShareRead, shareByEmail, shareWithTeam } from "./sharing";
import { addNote, decide } from "./submissions";
import { acceptInvitation, cancelInvitation, invite, setMemberActive, updateMember } from "./team";

export async function decideAction(submissionId: string, choice: string, note: string) {
  const result = await attempt(async () => {
    const id = check(idField, submissionId);
    const decision = check(decisionField, choice);
    const reason = check(decisionNoteField(decision), note);
    const { recipient, work } = await decide(await getActingMember("decide_submission"), id, decision, reason);
    after(() => sendLetter(recipient, decisionLetter(decision, { id, work, note: reason })));
  });
  refresh();
  return result;
}

export async function addNoteAction(submissionId: string, _: FormState, form: FormData) {
  const state = await submit(submissionPage.note.saved, async () => {
    const note = check(internalNoteField, text(form, "note"));
    await addNote(await getActingMember("add_internal_note"), check(idField, submissionId), note);
  });
  refresh();
  return state;
}

export async function savePlanAction(submissionId: string, _: FormState, form: FormData) {
  const state = await submit(submissionPage.plan.saved, async () => {
    const plan = check(planSchema, Object.fromEntries(form));
    const member = await getActingMember("manage_publication_plan");
    await savePlan(member, check(idField, submissionId), plan, text(form, "seen"));
  });
  refresh();
  return state;
}

export async function sendOfferAction(workId: string, _: FormState, form: FormData) {
  // Hata olunca sayfa yenilenmez: yazılan teklif metni formda kalır.
  return submit(offerPanel.sent, async () => {
    const message = check(offerField, text(form, "message"));
    const member = await getActingMember("decide_submission");
    const { id, work, recipient } = await sendOffer(member, check(idField, workId), message);
    if (recipient) after(() => sendLetter(recipient, offerLetter(member.publisher, work)));
    redirect(`${publisherPaths.submissions}/${id}?durum=gonderildi`);
  });
}

export async function withdrawOfferAction(id: string) {
  const result = await attempt(async () => withdrawOffer(await getActingMember("decide_submission"), check(idField, id)));
  refresh();
  return result;
}

const interestField = z.enum(interestKinds);

export async function toggleInterestAction(kind: InterestKind, targetId: string) {
  const result = await attempt(async () => {
    const chosen = check(interestField, kind);
    const member = await getActingMember(interestLabels[chosen].permission);
    const news = await toggleInterest(member, chosen, check(idField, targetId));
    if (news) after(() => sendLetter(news.recipient, interestLetter(chosen, news.message, news.path)));
  });
  refresh();
  return result;
}

const subjectSchema = z.object({ kind: z.enum(["work", "author"]), id: idField });

export async function shareWithTeamAction(kind: ShareEntity, id: string, _: FormState, form: FormData) {
  return submit(sharing.team.saved, async () => {
    const subject = check(subjectSchema, { kind, id });
    const seatIds = [...new Set(form.getAll("recipient").map(String))];
    const note = check(shareNoteField, text(form, "note"));
    await shareWithTeam(await getActingMember("share_internal"), subject, seatIds, note);
  });
}

export async function shareByEmailAction(kind: ShareEntity, id: string, _: FormState, form: FormData) {
  return submit(sharing.email.saved, async () => {
    const subject = check(subjectSchema, { kind, id });
    const email = check(shareEmailField, text(form, "email"));
    const note = check(shareNoteField, text(form, "note"));
    const share = await shareByEmail(await getActingMember("share_email"), subject, email, note);
    try {
      await sendLetter({ email, fullName: null }, shareLetter(share));
    } catch (error) {
      console.error("Paylaşım e-postası gönderilemedi:", error);
      throw new AccountError(sharing.email.failed);
    }
  });
}

export async function markShareReadAction(id: string) {
  const result = await attempt(async () => markShareRead(await getActingMember("view_shared_items"), check(idField, id)));
  refresh();
  return result;
}

export async function createRequestAction(workId: string, _: FormState, form: FormData) {
  const state = await submit(requestsPage.form.saved, async () => {
    const note = check(requestNoteField, text(form, "note"));
    await createRequest(await getActingMember("request_editor_review"), check(idField, workId), note);
  });
  refresh();
  return state;
}

export async function cancelRequestAction(id: string) {
  const result = await attempt(async () =>
    cancelRequest(await getActingMember("request_editor_review"), check(idField, id)),
  );
  refresh();
  return result;
}

const readSeat = (form: FormData) =>
  check(seatSchema, { role: text(form, "role"), permissions: form.getAll("permission").map(String) });

export async function inviteAction(_: FormState, form: FormData) {
  const state = await submit(teamPage.invite.sent, async () => {
    const email = check(memberEmailField, text(form, "email"));
    const invitation = await invite(await getActingMember("manage_members"), email, readSeat(form));
    const link = { label: teamPage.invite.link, url: invitation.url };
    try {
      await sendLetter({ email, fullName: null }, teamInvitationLetter(invitation));
      return { link };
    } catch (error) {
      console.error("Davet e-postası gönderilemedi:", error);
      return { link, message: teamPage.invite.notSent };
    }
  });
  refresh();
  return state;
}

export async function cancelInvitationAction(id: string) {
  const result = await attempt(async () => cancelInvitation(await getActingMember("manage_members"), check(idField, id)));
  refresh();
  return result;
}

export async function updateMemberAction(id: string, _: FormState, form: FormData) {
  const state = await submit(teamPage.members.saved, async () => {
    await updateMember(await getActingMember("manage_members"), check(idField, id), readSeat(form));
  });
  refresh();
  return state;
}

export async function setMemberActiveAction(id: string, isActive: boolean) {
  const result = await attempt(async () =>
    setMemberActive(await getActingMember("manage_members"), check(idField, id), isActive === true),
  );
  refresh();
  return result;
}

export async function saveProfileAction(_: FormState, form: FormData) {
  const state = await submit(profilePage.saved, async () =>
    saveProfile(await getActingMember("manage_members"), check(profileSchema, Object.fromEntries(form))),
  );
  refresh();
  return state;
}

export async function requestPermissionAction(permission: string, _: FormState, form: FormData) {
  const state = await submit(permissionsPage.messages.requested, async () => {
    const note = check(permissionNoteField, text(form, "note"));
    await requestPermission(await getActingMember(), check(permissionField, permission), note);
  });
  refresh();
  return state;
}

export async function reviewPermissionAction(id: string, isApproved: boolean, note: string) {
  const result = await attempt(async () => {
    const reason = check(permissionNoteField, note);
    await reviewPermission(await getActingMember("manage_permissions"), check(idField, id), isApproved === true, reason);
  });
  refresh();
  return result;
}

export async function acceptInvitationAction(token: string) {
  const session = await getSession();
  const result = await attempt(async () => {
    if (!session) throw new AccountError(invitationPage.signIn);
    const { user } = session;
    const { publisher, recipient } = await acceptInvitation(user, String(token));
    if (recipient) after(() => sendLetter(recipient, invitationAcceptedLetter(publisher, user.fullName)));
  });
  if (result.ok) redirect(publisherPaths.desk);
  return result;
}
