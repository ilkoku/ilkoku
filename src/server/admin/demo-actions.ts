"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { demoPage } from "@/content/admin/demo";
import type { FormState } from "@/server/account/actions";
import { buildDemo, removeDemo } from "@/server/demo/showcase";
import { check, requireConfirmation, submit, text } from "@/server/form";

import { getActingAdmin } from "./access";

const { build, remove, errors } = demoPage;
const passwordSchema = z
  .string()
  .min(12, errors.password)
  .max(72, errors.password)
  .regex(/^(?=.*\p{L})(?=.*\d)/u, errors.password);

export const buildDemoAction = async (_: FormState, form: FormData): Promise<FormState> =>
  submit(build.done, async () => {
    await getActingAdmin();
    await buildDemo(check(passwordSchema, text(form, "password")));
    refresh();
  });

export const removeDemoAction = async (_: FormState, form: FormData): Promise<FormState> =>
  submit(remove.done, async () => {
    await getActingAdmin();
    requireConfirmation(form, errors.unconfirmed);
    await removeDemo();
    refresh();
  });
