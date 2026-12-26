"use client";

import { useState } from "react";

import { profileForm } from "@/content/account";
import { searchText } from "@/lib/search-text";
import type { GenreGroup } from "@/lib/writer/genres";

import styles from "./profile.module.css";

const { genres: texts } = profileForm;

type GenrePickerProps = { groups: readonly GenreGroup[]; initial: readonly string[] };

/** Okurun tür seçimi. Seçilenler gizli alanlarla gider; arama listeyi daraltınca seçim kaybolmaz. */
export function GenrePicker({ groups, initial }: GenrePickerProps) {
  const [selected, setSelected] = useState(initial);
  const [search, setSearch] = useState("");
  const wanted = searchText(search);
  const visible = groups
    .map((group) => ({ ...group, genres: group.genres.filter((genre) => searchText(genre).includes(wanted)) }))
    .filter(({ genres }) => genres.length > 0);

  const toggle = (genre: string) =>
    setSelected(selected.includes(genre) ? selected.filter((item) => item !== genre) : [...selected, genre]);

  return (
    <div className={styles.picker}>
      <p role="status">{texts.selected(selected.length)}</p>
      <input
        type="search"
        aria-label={texts.search}
        placeholder={texts.searchHint}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {selected.length > 0 ? (
        <ul className={styles.chosen}>
          {selected.map((genre) => (
            <li key={genre}>
              <input type="hidden" name="genres" value={genre} />
              <button type="button" aria-label={texts.remove(genre)} onClick={() => toggle(genre)}>
                {genre} <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {visible.map(({ category, genres }, index) => (
        <details key={category} className={styles.group} open={wanted !== "" || index === 0}>
          <summary>
            {category}
            <small>{texts.groupCount(genres.filter((genre) => selected.includes(genre)).length, genres.length)}</small>
          </summary>
          <div>
            {genres.map((genre) => (
              <label key={genre}>
                <input type="checkbox" checked={selected.includes(genre)} onChange={() => toggle(genre)} />
                {genre}
              </label>
            ))}
          </div>
        </details>
      ))}
      {visible.length === 0 ? <p className={styles.empty}>{texts.noMatch}</p> : null}
    </div>
  );
}
