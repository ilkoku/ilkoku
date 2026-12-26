import { z } from "zod";

/** Yazı boyutu adımları, piksel (11–15 punto). */
export const fontSizes = [14.67, 16, 17.33, 18.67, 20];

export const typefaces = [
  { value: "book", label: "Kitap" },
  { value: "author", label: "Yazarın sayfası" },
] as const;

export const themes = [
  { value: "light", label: "Açık" },
  { value: "sepia", label: "Sepya" },
  { value: "dark", label: "Karanlık" },
] as const;

export const preferencesKey = "ilkoku:reader-preferences:v1";
export const preferencesSchema = z.object({
  fontSizeStep: z
    .int()
    .min(0)
    .max(fontSizes.length - 1),
  theme: z.enum(["light", "sepia", "dark"]),
  typeface: z.enum(["book", "author"]),
});
export type Preferences = z.infer<typeof preferencesSchema>;
export const defaultPreferences: Preferences = { fontSizeStep: 1, theme: "light", typeface: "book" };

export const displayKey = "ilkoku:published-book-display-mode:v1";
export const displaySchema = z.enum(["spread", "single"]);

/** Kişisel işaret kutusunun ekrandaki yeri, piksel. Taşınmadıysa sol alt köşede durur. */
export const toolboxKey = "ilkoku:reading-tools:position:v1";
export const toolboxSchema = z.object({ x: z.number(), y: z.number() }).nullable();

export const positionKey = (publicId: string, slug: string) => `ilkoku:reader-position:v2:${publicId}:${slug}`;
export const positionSchema = z.object({ item: z.string(), at: z.number().min(0).max(1) }).nullable();
