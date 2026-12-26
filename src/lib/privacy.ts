import { z } from "zod";

/** Yönetimin belirlediği çerez izni ve ziyaret ölçümü ayarları; alan adları kayıtlı ayarlarla aynıdır. */
export const consentSchema = z.object({
  bannerEnabled: z.boolean(),
  analyticsEnabled: z.boolean(),
  marketingEnabled: z.boolean(),
  consentModeEnabled: z.boolean(),
  rejectAllEnabled: z.boolean(),
  policyPath: z
    .string()
    .max(240)
    .regex(/^\/(?!\/)/),
  retentionDays: z.int().min(1).max(365),
});

const tagId = (pattern: RegExp) => z.string().trim().toUpperCase().regex(pattern);

export const measurementSchema = z.object({
  enabled: z.boolean(),
  gtmEnabled: z.boolean(),
  ga4Enabled: z.boolean(),
  gtmId: tagId(/^(GTM-[A-Z0-9]+)?$/),
  ga4MeasurementId: tagId(/^(G-[A-Z0-9]+)?$/),
  consentRequired: z.boolean(),
  debugMode: z.boolean(),
});

export type ConsentSettings = z.infer<typeof consentSchema>;
export type MeasurementSettings = z.infer<typeof measurementSchema>;
export type PrivacySettings = { consent: ConsentSettings; measurement: MeasurementSettings };

/** Ayar kaydedilene kadar ne pencere açılır ne de ölçüm yapılır. */
export const defaultPrivacy: PrivacySettings = {
  consent: {
    bannerEnabled: false,
    analyticsEnabled: false,
    marketingEnabled: false,
    consentModeEnabled: true,
    rejectAllEnabled: true,
    policyPath: "/yasal/cerez-politikasi",
    retentionDays: 180,
  },
  measurement: {
    enabled: false,
    gtmEnabled: false,
    ga4Enabled: false,
    gtmId: "",
    ga4MeasurementId: "",
    consentRequired: true,
    debugMode: false,
  },
};

const choiceSchema = z.object({
  version: z.literal(1),
  analytics: z.boolean(),
  marketing: z.boolean(),
  savedAt: z.number(),
  expiresAt: z.number(),
});

export type ConsentChoice = z.infer<typeof choiceSchema>;

const choiceEvent = "ilkoku:consent-saved";
const storageKey = "ilkoku:consent:v1";
const dayMs = 24 * 60 * 60 * 1000;

/** Ziyaretçinin bu tarayıcıda saklanan, süresi dolmamış seçimi. */
export function readChoice(): ConsentChoice | null {
  try {
    const { success, data } = choiceSchema.safeParse(JSON.parse(localStorage.getItem(storageKey) ?? "null"));
    return success && data.expiresAt > Date.now() ? data : null;
  } catch {
    return null;
  }
}

export function saveChoice(analytics: boolean, marketing: boolean, retentionDays: number): ConsentChoice {
  const savedAt = Date.now();
  const choice: ConsentChoice = { version: 1, analytics, marketing, savedAt, expiresAt: savedAt + retentionDays * dayMs };
  try {
    localStorage.setItem(storageKey, JSON.stringify(choice));
  } catch {
    // Tarayıcı saklamaya izin vermiyorsa seçim yalnız açık sayfada geçerlidir.
  }
  window.dispatchEvent(new Event(choiceEvent));
  return choice;
}

export const hasMarketingConsent = () => readChoice()?.marketing === true;

/** Seçim her kaydedildiğinde haber verir; dinlemeyi bırakan işlevi döndürür. */
export function onChoice(listener: () => void) {
  window.addEventListener(choiceEvent, listener);
  return () => window.removeEventListener(choiceEvent, listener);
}

/** Çerez penceresini yeniden açtıran olay. */
export const openPreferencesEvent = "ilkoku:consent-open";
