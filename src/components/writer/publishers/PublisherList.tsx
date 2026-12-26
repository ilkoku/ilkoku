"use client";

import { useState } from "react";

import { Avatar } from "@/components/member/Avatar";
import { EmptyState } from "@/components/writer/EmptyState";
import { publishersPage as page } from "@/content/publishers";
import { initials } from "@/lib/format";
import type { Publisher } from "@/lib/writer/submissions";

import styles from "./publishers.module.css";

const lower = (text: string) => text.toLocaleLowerCase("tr-TR");

type PublisherListProps = {
  publishers: Publisher[];
  /** Yazarın süreci olan yayınevleri. */
  knownIds: string[];
};

export function PublisherList({ publishers, knownIds }: PublisherListProps) {
  const [query, setQuery] = useState("");
  const [onlyKnown, setOnlyKnown] = useState(false);
  const { search, publisher: texts } = page;
  const shown = publishers.filter(
    ({ id, name }) => lower(name).includes(lower(query.trim())) && (!onlyKnown || knownIds.includes(id)),
  );

  return (
    <>
      <div className={styles.search}>
        <label>
          {search.label}
          <input
            type="search"
            value={query}
            placeholder={search.placeholder}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className={styles.pills}>
          <button type="button" aria-pressed={!onlyKnown} onClick={() => setOnlyKnown(false)}>
            {search.all}
          </button>
          <button type="button" aria-pressed={onlyKnown} onClick={() => setOnlyKnown(true)}>
            {search.applied}
          </button>
        </div>
      </div>

      {shown.length > 0 ? (
        <section className={styles.publishers} aria-label={page.title}>
          {shown.map(({ id, name, description, websiteUrl, logoUrl }) => (
            <article key={id}>
              <header>
                <Avatar name={name} url={logoUrl} letters={initials(name)} />
                <div>
                  <h2>{name}</h2>
                  <small>✓ {texts.verified}</small>
                </div>
              </header>
              <p>{description ?? texts.noDescription}</p>
              <footer>
                <span>{texts.network}</span>
                {websiteUrl ? (
                  <a href={websiteUrl} target="_blank" rel="noopener noreferrer">
                    {texts.website}
                  </a>
                ) : null}
              </footer>
            </article>
          ))}
        </section>
      ) : (
        <EmptyState
          icon={
            <svg viewBox="0 0 48 48">
              <path d="M7 19h34M10 19v20m7-20v20m7-20v20m7-20v20m7-20v20M6 40h36M9 14l15-7 15 7v5H9v-5Z" />
            </svg>
          }
          {...page.noPublishers}
        />
      )}
    </>
  );
}
