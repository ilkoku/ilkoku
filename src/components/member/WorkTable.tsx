import type { ReactNode } from "react";

import type { ContentRating } from "@/lib/catalog";
import { ratings } from "@/lib/catalog/query";
import { shortDate } from "@/lib/format";

import styles from "./work-table.module.css";

/** Editörün ve yayınevinin eserleri karşılaştırırken baktığı ortak bilgiler. */
type TableWork = {
  id: string;
  title: string;
  genre: string | null;
  rating: ContentRating;
  coverUrl: string | null;
  author: { name: string; username: string | null };
  chapterCount: number;
  readerCount: number;
  favoriteCount: number;
  commentCount: number;
  saleLabel: string;
  publishedAt: string;
};

type WorkTableProps<Work> = {
  works: Work[];
  columns: readonly string[];
  /** Eserin durumu: üstte kalın satır, altında açıklaması. */
  stateOf: (work: Work) => { label: string; text: string };
  actionsOf: (work: Work) => ReactNode;
  /** İşlem sütununun genişliği. */
  actions?: "wide" | "full";
};

const rumuz = (username: string | null) => username && `@${username.replace(/^@/, "")}`;

/** Eserleri tek satır düzeninde gösterir; durum ve işlemler sayfanın kendisinden gelir. */
export function WorkTable<Work extends TableWork>({ works, columns, stateOf, actionsOf, actions }: WorkTableProps<Work>) {
  return (
    <div className={styles.table} data-actions={actions}>
      <div className={styles.head} aria-hidden="true">
        {columns.map((column) => (
          <span key={column}>{column}</span>
        ))}
      </div>
      <ul>
        {works.map((work) => {
          const state = stateOf(work);
          return (
            <li key={work.id} className={styles.row}>
              <div className={styles.work}>
                <span className={styles.cover} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {work.coverUrl ? <img src={work.coverUrl} alt="" loading="lazy" /> : work.title.charAt(0)}
                </span>
                <div>
                  <h3>{work.title}</h3>
                  <p>{[work.author.name, rumuz(work.author.username)].filter(Boolean).join(" · ")}</p>
                  <p>
                    {work.chapterCount} bölüm · Yayın {shortDate(work.publishedAt)} · {work.saleLabel}
                  </p>
                </div>
              </div>
              <div className={styles.pair}>
                <strong>{work.genre ?? "Türsüz"}</strong>
                <span>{ratings[work.rating].short}</span>
              </div>
              <dl className={styles.counts}>
                <div>
                  <dt>Okur</dt>
                  <dd>{work.readerCount}</dd>
                </div>
                <div>
                  <dt>Beğeni</dt>
                  <dd>{work.favoriteCount}</dd>
                </div>
                <div>
                  <dt>Yorum</dt>
                  <dd>{work.commentCount}</dd>
                </div>
              </dl>
              <div className={styles.pair}>
                <strong>{state.label}</strong>
                <span>{state.text}</span>
              </div>
              <div className={styles.actions}>{actionsOf(work)}</div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
