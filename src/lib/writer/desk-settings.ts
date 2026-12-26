import { z } from "zod";

import { accessibilitySchema, defaultAccessibility } from "@/lib/accessibility/preferences";

import { atmosphereSchema, defaultAtmosphere } from "./atmosphere/preferences";
import { defaultPreferences, preferencesSchema } from "./editor/preferences";

/** Yazarın yazı ekranı: kâğıdı, ortamı ve erişilebilirlik ayarları. Hesabında tek kayıtta durur. */
export const deskSettingsSchema = z.object({
  paper: preferencesSchema,
  atmosphere: atmosphereSchema,
  accessibility: accessibilitySchema,
});

export type DeskSettings = z.infer<typeof deskSettingsSchema>;

export const defaultDeskSettings: DeskSettings = {
  paper: defaultPreferences,
  atmosphere: defaultAtmosphere,
  accessibility: defaultAccessibility,
};
