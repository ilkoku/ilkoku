import "server-only";

import { z } from "zod";

import { writerMessages } from "@/content/writer";
import { formattingSchema } from "@/lib/reading/manuscript";
import { chosenRatings, warningKeys } from "@/lib/work-content";
import { guides } from "@/lib/writing-school";

const genreLabels = guides.map(({ label }) => label);

export const titleField = z.string().trim().min(1, writerMessages.titleLength).max(200, writerMessages.titleLength);
export const genreField = z
  .string()
  .trim()
  .refine((genre) => genreLabels.includes(genre), writerMessages.genre);
/** Boş bırakılan alan veritabanında boş yazı değil, boş değer olur. */
const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((text) => text || null);
export const summaryField = optionalText(5000, writerMessages.summaryLength);
export const subtitleField = optionalText(280, writerMessages.subtitleLength);

/** Yazar bir şey seçmediyse boş. */
export const completionField = z
  .enum(["", "ongoing", "completed"], writerMessages.completion)
  .transform((completion) => completion || null);

export const classificationSchema = z
  .object({
    rating: z.enum(chosenRatings, writerMessages.rating),
    warnings: z.array(z.enum(warningKeys)),
    confirmed: z.literal(true, writerMessages.confirmation),
  })
  .refine(({ rating, warnings }) => rating === "all_ages" || warnings.length > 0, writerMessages.warnings)
  .transform(({ rating, warnings }) => ({
    contentRating: rating,
    contentWarnings: JSON.stringify(warningKeys.filter((key) => warnings.includes(key))),
    contentRatingConfirmedAt: new Date(),
  }));

export const readClassification = (form: FormData) => ({
  rating: form.get("rating"),
  warnings: form.getAll("warnings"),
  confirmed: form.get("confirmed") === "on",
});

export const itemTextSchema = z
  .object({
    title: z.string().trim().min(1, writerMessages.itemTitleLength).max(200, writerMessages.itemTitleLength),
    content: z
      .string()
      .max(500_000, writerMessages.contentLength)
      .transform((text) => text.replace(/\r\n?/g, "\n")),
    formatting: formattingSchema.nullable(),
    seen: z.string().max(64).nullable(),
  })
  .refine(
    ({ content, formatting }) => !formatting || formatting.contentLength === content.length,
    writerMessages.formatting,
  );
