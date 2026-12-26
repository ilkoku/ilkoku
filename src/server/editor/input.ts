import "server-only";

import { z } from "zod";

import { editorMessages, reviewAreas } from "@/content/editor";
import type { PublisherReport, ReviewReport, SecondEditorChoice } from "@/lib/editor/types";

const length = (min: number, max: number, message: string) =>
  z.string().trim().min(min, message).max(max, message);

const titleField = length(3, 160, editorMessages.titleLength);
const contentField = length(20, 10_000, editorMessages.contentLength);

export const emailField = (message: string) => z.string().trim().toLowerCase().pipe(z.email(message).max(320, message));

export const reportSchema: z.ZodType<ReviewReport> = z.object({
  title: titleField,
  content: contentField,
  category: z.enum(Object.keys(reviewAreas)),
  isImportant: z.boolean(),
});

/** Taslak yarım bırakılabilir; yalnız en uzun sınırlar aranır. */
export const draftSchema: z.ZodType<ReviewReport> = z.object({
  title: length(0, 160, editorMessages.titleLength),
  content: length(0, 10_000, editorMessages.contentLength),
  category: z.enum(Object.keys(reviewAreas)),
  isImportant: z.boolean(),
});

export const choiceSchema: z.ZodType<SecondEditorChoice> = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("pool") }),
  z.object({ mode: z.literal("specific"), editorId: z.uuid(editorMessages.chooseEditor) }),
  z.object({ mode: z.literal("external"), email: emailField(editorMessages.invalidEmail) }),
]);

export const publisherDraftSchema: z.ZodType<PublisherReport> = z.object({
  title: length(0, 160, editorMessages.titleLength),
  category: length(0, 60, editorMessages.categoryLength),
  content: length(0, 10_000, editorMessages.contentLength),
});

export const publisherReportSchema: z.ZodType<PublisherReport> = z.object({
  title: titleField,
  category: length(2, 60, editorMessages.categoryLength),
  content: contentField,
});
