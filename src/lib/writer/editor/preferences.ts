import { z } from "zod";

export const fonts = {
  typewriter: { label: "Daktilo", family: '"Courier New", Courier, monospace' },
  serif: { label: "Kitap", family: 'Georgia, "Times New Roman", serif' },
  sans: { label: "Sade", family: "Arial, Helvetica, sans-serif" },
};

/** Kâğıdın genişliği, piksel. */
export const widths = {
  book: { label: "Kitap", width: 560 },
  comfortable: { label: "Rahat", width: 864 },
  wide: { label: "Geniş", width: 928 },
};

export const views = { book: "Kitap", paper: "Kâğıt" };

export const lineHeights = { min: 1.15, max: 2.3, step: 0.1 };
export const zooms = { min: 50, max: 160, step: 10 };

export const preferencesKey = "ilkoku:writer-preferences:v1";
export const preferencesSchema = z.object({
  font: z.enum(["typewriter", "serif", "sans"]),
  lineHeight: z.number().min(lineHeights.min).max(lineHeights.max),
  width: z.enum(["book", "comfortable", "wide"]),
  view: z.enum(["book", "paper"]),
  zoom: z.int().min(zooms.min).max(zooms.max),
  spellcheck: z.boolean(),
});

export type Preferences = z.infer<typeof preferencesSchema>;
export const defaultPreferences: Preferences = {
  font: "typewriter",
  lineHeight: lineHeights.min,
  width: "book",
  view: "book",
  zoom: 100,
  spellcheck: true,
};
