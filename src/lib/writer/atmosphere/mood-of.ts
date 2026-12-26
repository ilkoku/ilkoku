import { genreMoods } from "@/content/genre-moods";

import { families } from "./families";
import { calmMood, type Mood } from "./moods";

/** Türün adına göre ruhu; 85 türün metni tarayıcıya gitmesin diye sayfa sunucuda seçer. */
export function moodOf(genre: string | null): Mood {
  const words = genreMoods[genre ?? ""];
  if (!words) return calmMood;
  const { family, arrival, opening, questions } = words;
  return { ...families[family], scene: family, arrival, opening, questions };
}
