"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { contractPage } from "@/content/contracts";
import type { FormState } from "@/server/account/actions";
import { requireActor, requireUser } from "@/server/account/session";
import { check, idField, submit } from "@/server/form";

import { answerContract, markViewed } from "./contracts";

const path = "/sozlesmelerim";
const { errors } = contractPage;

export async function markViewedAction(id: string) {
  const user = await requireUser(path);
  await markViewed(user.id, idField.parse(id));
  refresh();
}

const answerSchema = z.object({
  contract: z.uuid(errors.invalid),
  confirmed: z.literal("on", errors.unconfirmed),
  decision: z.enum(["accepted", "rejected"], errors.invalid),
  note: z
    .string()
    .trim()
    .max(3000, errors.note)
    .transform((note) => note || null),
});

export async function answerContractAction(_: FormState, form: FormData): Promise<FormState> {
  const result = await submit("", async () => {
    const user = await requireActor();
    const { contract, decision, note } = check(answerSchema, Object.fromEntries(form));
    await answerContract(user, contract, { decision, note });
  });
  if (result?.status === "success") refresh();
  return result;
}
