import type { ContentRating } from "@/lib/catalog/types";

/** Yazarın eserine seçebildiği hitap yaşları. */
export const chosenRatings = ["all_ages", "teen_13", "young_adult_16", "adult_18"] as const satisfies ContentRating[];

/** İçerik uyarıları; veritabanında bu sırayla saklanır. */
export const contentWarnings = {
  violence: "Şiddet",
  strong_language: "Ağır dil",
  sexual_themes: "Cinsel temalar",
  self_harm_or_abuse: "Kendine zarar veya istismar",
  alcohol_or_substances: "Alkol veya madde",
  horror_or_disturbing: "Korku veya rahatsız edici içerik",
};

export type ContentWarning = keyof typeof contentWarnings;
export const warningKeys = Object.keys(contentWarnings) as [ContentWarning];

export function readWarnings(text: string | null): ContentWarning[] {
  try {
    const saved: unknown = JSON.parse(text ?? "[]");
    return Array.isArray(saved) ? warningKeys.filter((key) => saved.includes(key)) : [];
  } catch {
    return [];
  }
}
