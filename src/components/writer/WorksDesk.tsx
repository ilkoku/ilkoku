"use client";

import { useRef, useState } from "react";

import night from "@/components/account/night.module.css";
import { workStatus, worksDesk } from "@/content/writer";
import { ratings } from "@/lib/catalog/query";
import { dateTime } from "@/lib/format";
import { containsText } from "@/lib/search-text";
import type { WriterWork } from "@/lib/writer/types";

import { CoverControl } from "./CoverControl";
import styles from "./desk.module.css";
import { ReviewPanel } from "./ReviewPanel";
import { WorkCover } from "./WorkCover";
import { WorkLinks } from "./WorkLinks";

type Tab = keyof typeof worksDesk.tabs;
type Sort = keyof typeof worksDesk.sorts;

const orders: Record<Sort, (a: WriterWork, b: WriterWork) => number> = {
  updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  title: (a, b) => a.title.localeCompare(b.title, "tr"),
  chapters: (a, b) => b.chapterCount - a.chapterCount,
};

const tabs = Object.keys(worksDesk.tabs) as Tab[];
const tabOf = ({ status }: WriterWork): Tab => (status === "archived" ? "archived" : "active");

type WorkCardProps = { work: WriterWork; canDelete: boolean; onDone: (message: string) => void };

function WorkCard({ work, canDelete, onDone }: WorkCardProps) {
  const isArchived = work.status === "archived";
  const facts = [
    { name: "Bölüm / Sayfa", value: `${work.chapterCount} / ${work.pageCount ?? "—"}` },
    { name: "İçerik sınıfı", value: ratings[work.rating].short },
    { name: "Kelime", value: work.words.toLocaleString("tr-TR") },
    { name: "Son düzenleme", value: dateTime(work.updatedAt) },
  ];
  return (
    <article className={styles.work}>
      <WorkCover work={work} />
      <div>
        <header>
          <h3>{work.title}</h3>
          <p className={night.eyebrow}>{work.genre ?? "Tür belirtilmedi"}</p>
          <p>{work.isHidden ? worksDesk.hidden : workStatus[work.status]}</p>
        </header>
        <dl className={styles.facts}>
          {facts.map(({ name, value }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <WorkLinks work={work} canDelete={canDelete} onDone={onDone} />
        {isArchived ? null : <CoverControl work={work} />}
      </div>
      {isArchived ? null : <ReviewPanel work={work} />}
    </article>
  );
}

type WorksDeskProps = {
  works: WriterWork[];
  /** Silinebilen taslakların kimlikleri. */
  deletable: Set<string>;
};

/** Eserlerim: arama, sıralama ve arşiv, sayfa yenilenmeden. */
export function WorksDesk({ works, deletable }: WorksDeskProps) {
  const [tab, setTab] = useState<Tab>("active");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>("updated");
  const [done, setDone] = useState("");
  const notice = useRef<HTMLParagraphElement>(null);

  // Kart, düğmesiyle birlikte listeden kalkar; odak ne olduğunu söyleyen satıra geçer.
  const tell = (message: string) => {
    setDone(message);
    notice.current?.focus();
  };

  const visible = works
    .filter((work) => tabOf(work) === tab && containsText(search, work.title))
    .sort(orders[sort]);

  return (
    <>
      <div className={styles.filters}>
        <div role="group" aria-label="Eser listesi">
          {tabs.map((id) => (
            <button key={id} type="button" aria-pressed={id === tab} onClick={() => setTab(id)}>
              {worksDesk.tabs[id]} <span>{works.filter((work) => tabOf(work) === id).length}</span>
            </button>
          ))}
        </div>
        <label>
          Eser ara
          <input
            type="search"
            value={search}
            placeholder="Başlığa göre ara"
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label>
          Sıralama
          <select value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
            {Object.entries(worksDesk.sorts).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p ref={notice} className={styles.done} role="status" tabIndex={-1}>
        {done}
      </p>
      {visible.length > 0 ? (
        <div>
          {visible.map((work) => (
            <WorkCard key={work.id} work={work} canDelete={deletable.has(work.id)} onDone={tell} />
          ))}
        </div>
      ) : (
        <p className={styles.empty}>{worksDesk.empty[tab]}</p>
      )}
      <p className={styles.footnote}>{worksDesk.remove.note}</p>
    </>
  );
}
