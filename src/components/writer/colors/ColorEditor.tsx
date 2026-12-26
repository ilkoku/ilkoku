"use client";

import { useEffect, useState } from "react";

import desk from "@/components/writer/desk.module.css";
import { colorGroups, colorsPage as page } from "@/content/colors";
import {
  colorKeys,
  createTheme,
  defaultTheme,
  formatHsl,
  formatRgb,
  lookColors,
  looks,
  parseHex,
  parseHsl,
  parseRgb,
  type ColorKey,
  type Look,
  type Theme,
} from "@/lib/writer/colors";

import { useColors } from "./ColorsProvider";
import styles from "./colors.module.css";

const codes = [
  { label: "HEX", format: (hex: string) => hex, parse: parseHex },
  { label: "RGB", format: formatRgb, parse: parseRgb },
  { label: "HSL", format: formatHsl, parse: parseHsl },
];

export function ColorEditor() {
  const { saved, save, draft, setDraft } = useColors();
  const [message, setMessage] = useState("");
  const { look, colors } = draft ?? saved;
  const isChanged = look !== saved.look || colorKeys.some((key) => colors[key] !== saved.colors[key]);

  // Kaydedilmeyen deneme bu sayfadan çıkınca biter.
  useEffect(() => () => setDraft(null), [setDraft]);

  const tryOut = (next: Theme) => {
    setDraft(next);
    setMessage("");
  };
  const change = (key: ColorKey, color: string) => tryOut(createTheme(look, { ...colors, [key]: color }));
  const store = (next: Theme, text: string) => {
    save(next);
    setDraft(null);
    setMessage(text);
  };

  return (
    <>
      <section className={styles.looks}>
        <div>
          <h2>{page.look.title}</h2>
          <p>{page.look.text}</p>
        </div>
        <div role="group" aria-label={page.look.title}>
          {(Object.keys(looks) as Look[]).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === look}
              onClick={() => tryOut(createTheme(name))}
            >
              <span
                aria-hidden="true"
                style={{ color: lookColors[name].text, background: lookColors[name].cardSurface }}
              >
                Aa
              </span>
              {looks[name]}
            </button>
          ))}
        </div>
      </section>
      {colorGroups.map(({ label: group, layers }) => (
        <div key={group} role="group" aria-label={group} className={styles.layers}>
          {layers.map(({ key, label, text }) => (
            <section key={key} className={styles.layer} aria-label={label}>
              <header>
                <div>
                  <h2>{label}</h2>
                  <p>{text}</p>
                </div>
                <label>
                  <input
                    type="color"
                    aria-label={`${label}: renk seç`}
                    value={colors[key].toLowerCase()}
                    onChange={({ target }) => change(key, target.value.toUpperCase())}
                  />
                  <span>{colors[key]}</span>
                </label>
              </header>
              <details>
                <summary>{page.codes}</summary>
                <div>
                  {codes.map(({ label: name, format, parse }) => (
                    <label key={name}>
                      {name}
                      <input
                        key={colors[key]}
                        defaultValue={format(colors[key])}
                        autoComplete="off"
                        spellCheck={false}
                        onBlur={({ target }) => {
                          const color = target.value === format(colors[key]) ? null : parse(target.value);
                          if (color) change(key, color);
                          else target.value = format(colors[key]);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") event.currentTarget.blur();
                        }}
                      />
                    </label>
                  ))}
                </div>
              </details>
              <button type="button" className={desk.quiet} onClick={() => change(key, lookColors[look][key])}>
                {page.reset}
              </button>
            </section>
          ))}
        </div>
      ))}

      <div className={styles.actions}>
        <p role="status">{message}</p>
        <button type="button" className={desk.quiet} onClick={() => store(defaultTheme, page.restored)}>
          {page.resetAll}
        </button>
        <button type="button" className={desk.primary} disabled={!isChanged} onClick={() => store(createTheme(look, colors), page.saved)}>
          {page.save}
        </button>
      </div>
    </>
  );
}
