"use server";

import { after } from "next/server";
import { z } from "zod";

import { formResults } from "@/content/contact";
import { contactLimits as limits } from "@/lib/contact";
import type { FormState } from "@/server/account/actions";
import { isBlocked, recordAttempt, type Attempt } from "@/server/account/attempts";
import { AccountError } from "@/server/account/error";
import { getVisitor } from "@/server/account/request";
import { check, submit } from "@/server/form";

import { notifyContactMessage, saveContactMessage } from "./contact";

const messageSchema = z.object({
  name: z.string(formResults.name).trim().min(1, formResults.name).max(limits.name, formResults.name),
  email: z.string(formResults.email).trim().max(limits.email, formResults.email).pipe(z.email(formResults.email)),
  subject: z.string().trim().max(limits.subject, formResults.subject).default(""),
  message: z.string(formResults.message).trim().min(1, formResults.message).max(limits.message, formResults.message),
});

export async function sendContactMessageAction(_: FormState, form: FormData): Promise<FormState> {
  return submit(formResults.received, async () => {
    const message = check(messageSchema, Object.fromEntries(form));
    const attempt: Attempt = { kind: "site_contact", email: message.email.toLowerCase(), ip: (await getVisitor()).ip };
    if (await isBlocked(attempt)) throw new AccountError(formResults.tooMany);

    await saveContactMessage(message);
    await recordAttempt(attempt);
    // E-posta gitmese de mesaj kayıtlıdır; ziyaretçi bekletilmez.
    after(() => notifyContactMessage(message));
  });
}
