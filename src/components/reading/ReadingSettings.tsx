"use client";

import { Dropdown } from "@/components/ui/Dropdown";
import { readingPage } from "@/content/reader";
import { fontSizes, themes, typefaces, type Preferences } from "@/lib/reading/preferences";

import styles from "./settings.module.css";

type ReadingSettingsProps = {
  preferences: Preferences;
  onChange: (preferences: Preferences) => void;
  hasAuthorPages: boolean;
  /** Kitap gibi iki sayfa ya da tek sayfa; ekran darsa boş. */
  display: { value: Display; onChange: (display: Display) => void } | null;
};

type Display = "spread" | "single";

const displays = [
  { value: "spread", label: "Kitap" },
  { value: "single", label: "Tek Sayfa" },
] as const;

export function ReadingSettings({ preferences, onChange, hasAuthorPages, display }: ReadingSettingsProps) {
  const { fontSizeStep, theme, typeface } = preferences;
  const usesAuthorPages = hasAuthorPages && typeface === "author";
  const change = (next: Partial<Preferences>) => onChange({ ...preferences, ...next });

  return (
    <Dropdown
      className={styles.settings}
      summary={
        <>
          <span aria-hidden="true">Aa</span> <span>Okuma ayarları</span>
        </>
      }
    >
      <div className={styles.panel}>
        {display ? (
          <div role="group" aria-label="Görünüm">
            <span>Görünüm</span>
            {displays.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={display.value === value}
                onClick={() => display.onChange(value)}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
        {hasAuthorPages ? (
          <div role="group" aria-label="Yazı">
            <span>Yazı</span>
            {typefaces.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={typeface === value}
                onClick={() => change({ typeface: value })}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
        {usesAuthorPages ? (
          <p>{readingPage.authorPages}</p>
        ) : (
          <div role="group" aria-label="Boyut">
            <span>Boyut</span>
            <button
              type="button"
              aria-label="Yazıyı küçült"
              disabled={fontSizeStep === 0}
              onClick={() => change({ fontSizeStep: fontSizeStep - 1 })}
            >
              <span aria-hidden="true">A−</span>
            </button>
            <output>
              {fontSizeStep + 1} / {fontSizes.length}
            </output>
            <button
              type="button"
              aria-label="Yazıyı büyüt"
              disabled={fontSizeStep === fontSizes.length - 1}
              onClick={() => change({ fontSizeStep: fontSizeStep + 1 })}
            >
              <span aria-hidden="true">A+</span>
            </button>
          </div>
        )}
        <div role="group" aria-label="Tema">
          <span>Tema</span>
          {themes.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={theme === value} onClick={() => change({ theme: value })}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </Dropdown>
  );
}
