"use client";

import Link from "next/link";

import { classification as texts } from "@/content/writer";
import { ratings } from "@/lib/catalog/query";
import { chosenRatings, contentWarnings, warningKeys } from "@/lib/work-content";
import type { Classification } from "@/lib/writer/types";

import styles from "./work-form.module.css";

type ClassificationFieldsProps = {
  value: Classification;
  onChange: (value: Classification) => void;
  /** Yazar 18 yaşından küçükse 18+ seçince uyarı gösterilir. */
  isMinor?: boolean;
};

/** Yaş sınıfı, içerik uyarıları ve yazarın onayı; hem formlarda hem yazı ekranında kullanılır. */
export function ClassificationFields({ value, onChange, isMinor = false }: ClassificationFieldsProps) {
  const { rating, warnings, confirmed } = value;
  // Sınıf ya da uyarı değişince onay yeniden istenir.
  const change = (part: Partial<Classification>) => onChange({ ...value, confirmed: false, ...part });

  return (
    <fieldset className={styles.classification}>
      <legend>{texts.title}</legend>
      <p>{texts.text}</p>
      <label className={styles.field}>
        {texts.rating}
        <select
          name="rating"
          value={rating === "unrated" ? "" : rating}
          required
          onChange={(event) => change({ rating: chosenRatings.find((id) => id === event.target.value) ?? "unrated" })}
        >
          <option value="" disabled>
            {texts.choose}
          </option>
          {chosenRatings.map((id) => (
            <option key={id} value={id}>
              {id === "adult_18" ? texts.adultNote : ratings[id].label}
            </option>
          ))}
        </select>
      </label>
      {isMinor && rating === "adult_18" ? <p role="status">{texts.minorNote}</p> : null}
      <div role="group" aria-label={texts.warnings} className={styles.warnings}>
        <span>{texts.warnings}</span>
        {warningKeys.map((key) => (
          <label key={key}>
            <input
              type="checkbox"
              name="warnings"
              value={key}
              checked={warnings.includes(key)}
              onChange={(event) =>
                change({ warnings: event.target.checked ? [...warnings, key] : warnings.filter((other) => other !== key) })
              }
            />
            {contentWarnings[key]}
          </label>
        ))}
      </div>
      <label className={styles.confirm}>
        <input
          type="checkbox"
          name="confirmed"
          checked={confirmed}
          required
          onChange={(event) => onChange({ ...value, confirmed: event.target.checked })}
        />
        <span>
          {texts.confirm}{" "}
          <Link href="/icerik-ve-yas-politikasi" target="_blank">
            {texts.policy}
          </Link>
        </span>
      </label>
    </fieldset>
  );
}
