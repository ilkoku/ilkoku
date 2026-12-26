"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";

import { publishersPage } from "@/content/publishers";
import type { FormState } from "@/server/account/actions";
import { attempt, check, idField, submit, text } from "@/server/form";
import { sendContractAnswerMail, sendOfferDecisionMail } from "@/server/mail/account-mails";

import { getActingWriter } from "./access";
import { answerOffer, answerPublishingContract, withdrawSubmission, type OfferDecision } from "./publishers";

const { invalidReason } = publishersPage.contractAnswer;
const decisionField = z.enum(["accepted", "rejected"]);
const versionField = z.int().positive();
const reasonField = z.string().trim().min(10, invalidReason).max(2000, invalidReason);

export async function answerOfferAction(offerId: string, answer: OfferDecision) {
  const [id, decision] = [idField.parse(offerId), decisionField.parse(answer)];
  const result = await attempt(async () => {
    const { id: authorId } = await getActingWriter();
    const { recipient, workTitle } = await answerOffer(authorId, id, decision);
    if (recipient) {
      after(() => sendOfferDecisionMail(recipient, { id, workTitle, isAccepted: decision === "accepted" }));
    }
  });
  refresh();
  return result;
}

async function answerContract(submissionId: string, version: number, decision: OfferDecision, reason: string | null) {
  const { id: authorId } = await getActingWriter();
  const id = idField.parse(submissionId);
  const answer = { version: versionField.parse(version), decision, reason };
  const { recipient, workTitle } = await answerPublishingContract(authorId, id, answer);
  if (recipient) after(() => sendContractAnswerMail(recipient, { id, workTitle, isAccepted: decision === "accepted" }));
}

export async function acceptContractAction(submissionId: string, version: number) {
  const result = await attempt(() => answerContract(submissionId, version, "accepted", null));
  refresh();
  return result;
}

export async function rejectContractAction(submissionId: string, version: number, _: FormState, form: FormData) {
  const result = await submit("", async () =>
    answerContract(submissionId, version, "rejected", check(reasonField, text(form, "reason"))),
  );
  refresh();
  return result;
}

export async function withdrawSubmissionAction(submissionId: string) {
  const result = await attempt(async () =>
    withdrawSubmission((await getActingWriter()).id, idField.parse(submissionId)),
  );
  refresh();
  return result;
}
