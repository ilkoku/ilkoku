"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import type { consentBanner } from "@/content/privacy";
import { readChoice, saveChoice, type ConsentChoice, type ConsentSettings } from "@/lib/privacy";

import styles from "./consent-banner.module.css";

type Props = { texts: typeof consentBanner; settings: ConsentSettings; onChoose: (choice: ConsentChoice) => void };

export function ConsentBanner({ texts, settings, onChoose }: Props) {
  const [isDetailed, setIsDetailed] = useState(false);
  const [analytics, setAnalytics] = useState(() => readChoice()?.analytics ?? false);
  const [marketing, setMarketing] = useState(() => readChoice()?.marketing ?? false);
  const card = useRef<HTMLDivElement>(null);

  // Pencerenin kapladığı yer: sayfanın sonuna boşluk olur, klavyeyle gidilen öğe de altında kalmaz (globals.css).
  useEffect(() => {
    const element = card.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty("--consent-space", `${element.offsetHeight + 32}px`);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--consent-space");
    };
  }, []);

  const choose = (allowAnalytics: boolean, allowMarketing: boolean) =>
    onChoose(
      saveChoice(
        settings.analyticsEnabled && allowAnalytics,
        settings.marketingEnabled && allowMarketing,
        settings.retentionDays,
      ),
    );

  const categories = [
    { ...texts.analytics, isOffered: settings.analyticsEnabled, checked: analytics, set: setAnalytics },
    { ...texts.marketing, isOffered: settings.marketingEnabled, checked: marketing, set: setMarketing },
  ].filter(({ isOffered }) => isOffered);

  return (
    <aside className={styles.shell} aria-label={texts.label}>
      <div className={styles.card} ref={card}>
        <div className={styles.copy}>
          <strong>{texts.title}</strong>
          <p>
            {texts.text}{" "}
            <Link prefetch={false} href={settings.policyPath}>
              {texts.policy}
            </Link>
          </p>
        </div>

        {isDetailed ? (
          <div className={styles.categories}>
            <div className={styles.categoryRow}>
              <span>
                <strong>{texts.required.title}</strong>
                <small>{texts.required.text}</small>
              </span>
              <span className={styles.required}>{texts.required.note}</span>
            </div>
            {categories.map(({ title, text, checked, set }) => (
              <label key={title} className={styles.categoryRow}>
                <span>
                  <strong>{title}</strong>
                  <small>{text}</small>
                </span>
                <input type="checkbox" checked={checked} onChange={(event) => set(event.target.checked)} />
              </label>
            ))}
          </div>
        ) : null}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondary}
            aria-expanded={isDetailed}
            onClick={() => setIsDetailed(!isDetailed)}
          >
            {isDetailed ? texts.close : texts.open}
          </button>
          {settings.rejectAllEnabled ? (
            <button type="button" className={styles.secondary} onClick={() => choose(false, false)}>
              {texts.reject}
            </button>
          ) : null}
          {isDetailed ? (
            <button type="button" className={styles.primary} onClick={() => choose(analytics, marketing)}>
              {texts.save}
            </button>
          ) : null}
          <button type="button" className={styles.primary} onClick={() => choose(true, true)}>
            {texts.accept}
          </button>
        </div>
      </div>
    </aside>
  );
}
