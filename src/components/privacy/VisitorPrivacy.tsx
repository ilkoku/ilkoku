"use client";

import { useEffect, useEffectEvent, useState } from "react";

import type { consentBanner } from "@/content/privacy";
import { openPreferencesEvent, readChoice, type ConsentChoice, type PrivacySettings } from "@/lib/privacy";
import { applyChoice, track } from "@/lib/visits";

import { ConsentBanner } from "./ConsentBanner";

function trackLink({ target }: MouseEvent) {
  const link = target instanceof Element ? target.closest("a") : null;
  if (!link) return;

  const placement = link.closest<HTMLElement>("[data-cta]")?.dataset.cta;
  if (link.protocol === "mailto:") track("site_contact_click", { channel: "email" });
  else if (/(^|\.)linkedin\.com$/.test(link.hostname)) track("site_contact_click", { channel: "linkedin" });
  else if (link.hostname === "wa.me") track("site_share_click", { channel: "whatsapp", placement: "work_share" });
  else if (placement) track("site_cta_click", { placement });
}

/** Çerez izni penceresi ve yalnız izin verilirse çalışan ziyaret ölçümü. */
export function VisitorPrivacy({ texts }: { texts: typeof consentBanner }) {
  const [settings, setSettings] = useState<PrivacySettings | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const start = useEffectEvent((loaded: PrivacySettings) => {
    const choice = readChoice();
    setSettings(loaded);
    setIsOpen(loaded.consent.bannerEnabled && !choice);
    // Çerez Politikası'ndaki düğme yalnız pencere kullanılıyorsa görünür.
    document.documentElement.toggleAttribute("data-asks-consent", loaded.consent.bannerEnabled);
    applyChoice(loaded, choice);
  });

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/site-privacy", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then(start)
      // Ayar okunamazsa ölçüm yapılmaz, site etkilenmez.
      .catch(() => undefined);

    const open = () => setIsOpen(true);
    window.addEventListener(openPreferencesEvent, open);
    document.addEventListener("click", trackLink);
    return () => {
      controller.abort();
      window.removeEventListener(openPreferencesEvent, open);
      document.removeEventListener("click", trackLink);
    };
  }, []);

  if (!settings?.consent.bannerEnabled || !isOpen) return null;

  const finish = (choice: ConsentChoice) => {
    applyChoice(settings, choice);
    setIsOpen(false);
  };
  return <ConsentBanner texts={texts} settings={settings.consent} onChoose={finish} />;
}
