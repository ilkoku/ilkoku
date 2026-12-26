"use server";

import { refresh } from "next/cache";

import { emailsPage, operationsPage } from "@/content/admin/emails";
import type { FormState } from "@/server/account/actions";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db } from "@/server/db";
import { check, idField, requireConfirmation, submit } from "@/server/form";
import { testLetter } from "@/server/mail/admin-letters";
import { sendLetter } from "@/server/mail/letter";
import { mailSettings } from "@/server/mail/send";

import { getActingAdmin } from "./access";
import { checkEmails, retryEmail } from "./email-operations";

const { test } = emailsPage;
const { check: checkTexts, retry } = operationsPage;

export async function sendTestEmailAction(): Promise<FormState> {
  const result = await submit(mailSettings.isLive ? test.sent : test.kept, async () => {
    const admin = await getActingAdmin();
    if (!(await sendLetter(admin, testLetter))) throw new AccountError(test.failed);
    await audit(db(), {
      action: "email_test_sent",
      userId: admin.id,
      details: { template: testLetter.template, recipientCount: 1 },
    });
  });
  // Gitmeyen e-postanın nedeni de listede görünür.
  refresh();
  return result;
}

export const checkEmailsAction = async (): Promise<FormState> =>
  submit("", async () => {
    await getActingAdmin();
    const counts = await checkEmails("admin");
    if (!counts) throw new AccountError(checkTexts.busy);
    refresh();
    return { message: checkTexts.done(counts) };
  });

export const retryEmailAction = async (emailId: string, _: FormState, form: FormData): Promise<FormState> =>
  submit(retry.done, async () => {
    requireConfirmation(form, retry.unconfirmed);
    await retryEmail(check(idField, emailId));
    refresh();
  });
