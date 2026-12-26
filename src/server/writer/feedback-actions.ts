"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { attempt } from "@/server/form";

import { getActingWriter } from "./access";
import { markFeedback } from "./feedback";

const idsField = z.array(z.uuid()).min(1).max(2);
const statusField = z.enum(["read", "archived"]);

export async function markFeedbackAction(ids: string[], status: "read" | "archived") {
  const result = await attempt(async () =>
    markFeedback((await getActingWriter()).id, idsField.parse(ids), statusField.parse(status)),
  );
  refresh();
  return result;
}
