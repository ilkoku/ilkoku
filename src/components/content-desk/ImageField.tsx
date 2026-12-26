"use client";

import { useState } from "react";

import { editor as texts, fieldName } from "@/content/cms/texts";

import styles from "./editor.module.css";
import type { LibraryImage } from "./ValueEditor";

type Picture = { id: string; width: number; height: number; alt: string };

type ImageFieldProps = {
  name: string;
  images: LibraryImage[];
  image?: Picture;
  /** Yalnız adresi bilinen görsel. */
  path?: string;
  onChange: (image: Picture) => void;
};

const addressOf = (id: string) => `/api/media/${id}`;

/** Görsel ve açıklaması; yenisi kitaplıktan seçilir. */
export function ImageField({ name, images, image, path, onChange }: ImageFieldProps) {
  const [isPicking, setPicking] = useState(false);
  const source = path ?? (image?.id ? addressOf(image.id) : null);

  return (
    <div className={styles.image}>
      <strong>{fieldName(name)}</strong>
      {source ? (
        // eslint-disable-next-line @next/next/no-img-element -- Küçük önizleme; görselin gerçek ölçüsü de buradan okunur.
        <img src={source} alt="" />
      ) : (
        <p>{texts.imageMissing}</p>
      )}
      <button type="button" aria-expanded={isPicking} onClick={() => setPicking(!isPicking)}>
        {isPicking ? texts.closeImages : source ? texts.changeImage : texts.pickImage}
      </button>
      {image ? (
        <label className={styles.words}>
          <span>{fieldName("alt")}</span>
          <input value={image.alt} onChange={(event) => onChange({ ...image, alt: event.target.value })} />
        </label>
      ) : null}
      {isPicking ? (
        images.length > 0 ? (
          <ul className={styles.gallery}>
            {images.map(({ id, title, alt }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={(event) => {
                    const { naturalWidth, naturalHeight } = event.currentTarget.querySelector("img")!;
                    // Görsel daha inmediyse ölçüsü bilinmez; seçim bekler.
                    if (naturalWidth === 0) return;
                    onChange({ id, width: naturalWidth, height: naturalHeight, alt: alt || image?.alt || title });
                    setPicking(false);
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- Seçilince gerçek ölçüsü buradan okunur. */}
                  <img src={addressOf(id)} alt="" loading="lazy" />
                  {title}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>{texts.noImages}</p>
        )
      ) : null}
    </div>
  );
}
