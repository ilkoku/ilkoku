"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { ageGate } from "@/content/reader";
import { accountPath } from "@/lib/account";
import { safeNextPath } from "@/lib/return-path";
import type { FormState } from "@/server/account/actions";
import { requireUser } from "@/server/account/session";
import { db } from "@/server/db";
import { attempt } from "@/server/form";

import { agePath, consentPath, deniedPath, getAgeAccess, requireAge, saveAdultConsent, saveBirthDate } from "./access";
import { readBirthDate } from "./birth-date";

export async function saveBirthDateAction(_: FormState, form: FormData): Promise<FormState> {
  const next = safeNextPath(form.get("next"), "/calisma-alanim");
  const user = await requireUser(agePath(next));

  if ((await getAgeAccess(user)).needsBirthDate) {
    const result = await attempt(async () => {
      const birthDate = readBirthDate(String(form.get("birth-date") ?? ""));
      await db().$transaction((transaction) => saveBirthDate(transaction, user.id, birthDate));
    });
    if (!result.ok) return { status: "error", message: result.message, field: result.field };
  }
  redirect(next);
}

export async function acceptAdultContentAction(_: FormState, form: FormData): Promise<FormState> {
  const next = safeNextPath(form.get("next"), "/calisma-alanim");
  const user = await requireUser(consentPath(next));
  if (form.get("consent") !== "accepted") return { status: "error", message: ageGate.consent.required };

  const access = await requireAge(user, consentPath(next));
  if (!access.isAdult) redirect(deniedPath("18-plus"));
  if (!access.canReadAdult) await saveAdultConsent(user.id, true);
  redirect(next);
}

export async function revokeAdultContentAction(): Promise<FormState> {
  const user = await requireUser(accountPath);
  if (user.role !== "admin") await saveAdultConsent(user.id, false);
  revalidatePath(accountPath);
  return { status: "success", message: ageGate.revoked };
}
