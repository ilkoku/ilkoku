"use server";

import { z } from "zod";

import { deskSettingsSchema, type DeskSettings } from "@/lib/writer/desk-settings";
import { attempt, check, text } from "@/server/form";

import { getActingWriter } from "./access";
import { removeBackground, saveBackground, saveDeskSettings } from "./desk-settings";

const percent = z.coerce.number().min(0).max(100);

export const saveDeskSettingsAction = async (settings: DeskSettings) =>
  attempt(async () => {
    const writer = await getActingWriter();
    await saveDeskSettings(writer.id, check(deskSettingsSchema, settings));
  });

export const saveBackgroundAction = async (form: FormData) =>
  attempt(async () => {
    const writer = await getActingWriter();
    const file = form.get("image");
    await saveBackground(writer.id, check(z.file(), file), {
      focus: { x: check(percent, text(form, "x")), y: check(percent, text(form, "y")) },
      isSmall: text(form, "isSmall") === "true",
    });
  });

export const removeBackgroundAction = async () =>
  attempt(async () => {
    const writer = await getActingWriter();
    await removeBackground(writer.id);
  });
