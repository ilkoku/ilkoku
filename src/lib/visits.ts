import type { ConsentChoice, PrivacySettings } from "./privacy";

/** Ölçülen hareketler. Bağlantı metni, adres, ad ya da e-posta hiçbir zaman gönderilmez. */
type VisitEvent = {
  site_cta_click: { placement: string };
  site_contact_click: { channel: "email" | "linkedin" | "whatsapp" };
  site_form_success: { form: "public_contact" };
  site_share_click: { channel: "whatsapp"; placement: "work_share" };
};

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const scriptHost = "https://www.googletagmanager.com";
const providers = new Set<string>();

/** Ölçüme izin verildiği sürece hareketlerin gönderildiği Google etiketi. */
let target: { ga4Id?: string } | null = null;

const gtag: (...command: unknown[]) => void = function () {
  window.dataLayer ??= [];
  // Google etiketi dizi değil, işlevin kendi `arguments` nesnesini bekler.
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
};

const permission = (isGranted: boolean) => (isGranted ? "granted" : "denied");

function loadScript(path: string, id: string) {
  providers.add(id);
  const src = `${scriptHost}/${path}?id=${id}`;
  document.head.append(Object.assign(document.createElement("script"), { async: true, src }));
}

/** İzin varsa ölçümü başlatır, geri alındıysa durdurur. İzinden önce Google'a hiçbir istek gitmez. */
export function applyChoice({ consent, measurement }: PrivacySettings, choice: ConsentChoice | null) {
  const { gtmEnabled, ga4Enabled, gtmId, ga4MeasurementId, consentRequired, debugMode } = measurement;
  const isAllowed = measurement.enabled && (choice?.analytics === true || !consentRequired);

  target = isAllowed ? { ga4Id: ga4MeasurementId || undefined } : null;
  if (!isAllowed && providers.size === 0) return;

  if (consent.consentModeEnabled) {
    const ads = permission(isAllowed && consent.marketingEnabled && choice?.marketing === true);
    gtag("consent", providers.size === 0 ? "default" : "update", {
      analytics_storage: permission(isAllowed),
      ad_storage: ads,
      ad_user_data: ads,
      ad_personalization: ads,
    });
  }
  if (!isAllowed) return;

  if (gtmEnabled && gtmId && !providers.has(gtmId)) {
    (window.dataLayer ??= []).push({ "gtm.start": Date.now(), event: "gtm.js" });
    loadScript("gtm.js", gtmId);
  }
  if (ga4Enabled && ga4MeasurementId && !providers.has(ga4MeasurementId)) {
    loadScript("gtag/js", ga4MeasurementId);
    gtag("js", new Date());
    gtag("config", ga4MeasurementId, debugMode ? { debug_mode: true } : {});
  }
}

export function track<Name extends keyof VisitEvent>(name: Name, details: VisitEvent[Name]) {
  if (target) gtag("event", name, { ...details, ...(target.ga4Id ? { send_to: target.ga4Id } : {}) });
}
