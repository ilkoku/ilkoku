import { z } from "zod";

/** Her biri ayrı ayrı açılan erişilebilirlik ayarları. */
export const accessibilitySchema = z.object({
  largeText: z.boolean(),
  highContrast: z.boolean(),
  readableFont: z.boolean(),
  lineGuide: z.boolean(),
  bigButtons: z.boolean(),
  stickyShift: z.boolean(),
  visibleSignals: z.boolean(),
  stillness: z.boolean(),
});

export type AccessibilityPreferences = z.infer<typeof accessibilitySchema>;
export type AccessibilityOption = keyof AccessibilityPreferences;

export const defaultAccessibility: AccessibilityPreferences = {
  largeText: false,
  highContrast: false,
  readableFont: false,
  lineGuide: false,
  bigButtons: false,
  stickyShift: false,
  visibleSignals: false,
  stillness: false,
};
