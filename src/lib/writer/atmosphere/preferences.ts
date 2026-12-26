import { z } from "zod";

export const levels = { off: "Kapalı", soft: "Hafif", full: "Tam" };
export type Level = keyof typeof levels;

export const atmosphereSchema = z.object({
  level: z.enum(["off", "soft", "full"]),
  hasMotion: z.boolean(),
  /** Cümle bitince, günlük hedef dolunca sahnenin verdiği küçük karşılık. */
  hasAnswers: z.boolean(),
  /** Yazarken kâğıdın kayması ve daktilonun görünmesi. */
  hasTypewriter: z.boolean(),
  hasKeySound: z.boolean(),
  /** Yazarın kendi çalma listesinin bağlantısı. */
  music: z.string().max(500),
});

export type AtmospherePreferences = z.infer<typeof atmosphereSchema>;
export const defaultAtmosphere: AtmospherePreferences = {
  level: "full",
  hasMotion: true,
  hasAnswers: true,
  hasTypewriter: true,
  hasKeySound: false,
  music: "",
};
