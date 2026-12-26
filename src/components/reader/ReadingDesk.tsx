"use client";

import Link from "next/link";
import { useState } from "react";
import { z } from "zod";

import night from "@/components/account/night.module.css";
import { Dropdown } from "@/components/ui/Dropdown";
import { desk } from "@/content/reader";
import { ratings } from "@/lib/catalog/query";
import type { MemberWork } from "@/lib/reader/types";
import { withReturnPath } from "@/lib/return-path";
import { useStored } from "@/lib/use-stored";
import { toggleFavoriteAction } from "@/server/reader/actions";

import { FavoriteButton } from "./FavoriteButton";
import { ReadingAction } from "./ReadingAction";
import { ShelfCover } from "./ShelfCover";
import styles from "./reading-desk.module.css";

type ShelfId = keyof typeof desk.shelves;

type ReadingDeskProps = { readerId: string; continued: MemberWork[]; shelves: Record<ShelfId, MemberWork[]> };

const hiddenSchema = z.array(z.string());
const nothingHidden: string[] = [];
const shelfIds = Object.keys(desk.shelves) as ShelfId[];

function DeskCard({ work, onHide }: { work: MemberWork; onHide: () => void }) {
  const { reading } = work;
  return (
    <article className={styles.card}>
      <button type="button" className={styles.hide} aria-label={`${work.title} eserini gizle`} onClick={onHide}>
        ×
      </button>
      <ShelfCover work={work} className={styles.cover} />
      <div>
        <p>{[work.genre, work.author.name].filter(Boolean).join(" · ")}</p>
        <h3>{work.title}</h3>
        <ul>
          <li>Hitap {ratings[work.rating].short}</li>
          <li>{work.chapterCount} bölüm</li>
        </ul>
        {reading ? (
          <p className={styles.progress}>
            <progress max={100} value={reading.percent} aria-label={`${work.title} okuma ilerlemesi`} />
            <span>
              {reading.chapter.position}. bölüm · %{reading.percent}
            </span>
          </p>
        ) : null}
        <div className={styles.links}>
          <Link href={withReturnPath(`/kitap/${work.slug}/pasaport`, "/okuyucu")}>Eser Pasaportu</Link>
          <form action={toggleFavoriteAction}>
            <input type="hidden" name="work" value={work.id} />
            <FavoriteButton
              isFavorite={work.isFavorite}
              name={work.title}
              labels={{ add: "Favoriye Ekle", remove: "Favoriden Çıkar" }}
            />
          </form>
        </div>
        <div className={styles.actions}>
          <Link className={styles.outline} href={withReturnPath(`/kitap/${work.slug}`, "/okuyucu")}>
            Eseri İncele
          </Link>
          {reading ? <ReadingAction work={work} returnPath="/okuyucu" className={night.button} /> : null}
        </div>
      </div>
    </article>
  );
}

type WorkSectionProps = {
  eyebrow: string;
  title: string;
  /** Sürdürülen eserlerde son okunan öne çıkar; raflarda kapaklar yan yana dizilir. */
  arrangement: "front" | "shelf";
  href?: string;
  works: MemberWork[];
  hidden: string[];
  onHide: (id: string) => void;
  empty: { title: string; text: string; action?: { label: string; href: string } };
  cleared: { title: string; text: string };
};

function WorkSection({ eyebrow, title, arrangement, href, works, hidden, onHide, empty, cleared }: WorkSectionProps) {
  const visible = works.filter(({ id }) => !hidden.includes(id));
  const message: WorkSectionProps["empty"] = works.length > 0 ? cleared : empty;

  return (
    <section className={styles.section}>
      <header>
        <div>
          <p className={night.eyebrow}>{eyebrow}</p>
          <h2>{title}</h2>
        </div>
        <p>
          <span>{visible.length} eser</span>
          {href && visible.length > 0 ? <Link href={href}>Tümünü Gör</Link> : null}
        </p>
      </header>
      {visible.length > 0 ? (
        <div className={styles[arrangement]}>
          {visible.map((work) => (
            <DeskCard key={work.id} work={work} onHide={() => onHide(work.id)} />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <h3>{message.title}</h3>
          <p>{message.text}</p>
          {message.action ? (
            <Link className={styles.outline} href={message.action.href}>
              {message.action.label}
            </Link>
          ) : null}
        </div>
      )}
    </section>
  );
}

/** Okuma masası: üstte sürdürülen eserler, altta raflar. Gizlenen eserler yalnız bu tarayıcıda tutulur. */
export function ReadingDesk({ readerId, continued, shelves }: ReadingDeskProps) {
  const [shelfId, setShelfId] = useState<ShelfId>("fresh");
  const [hidden, setHidden] = useStored(`ilkoku:reader-hidden-works:v2:${readerId}`, hiddenSchema, nothingHidden);

  const works = [continued, ...Object.values(shelves)].flat();
  const hiddenWorks = [...new Map(works.map((work) => [work.id, work])).values()].filter(({ id }) => hidden.includes(id));
  const hide = (id: string) => setHidden([...hidden, id]);
  const shelf = desk.shelves[shelfId];

  return (
    <>
      <WorkSection {...desk.continue} arrangement="front" works={continued} hidden={hidden} onHide={hide} />

      <div className={styles.shelves}>
        <div role="group" aria-label="Raflar">
          {shelfIds.map((id) => (
            <button key={id} type="button" aria-pressed={id === shelfId} onClick={() => setShelfId(id)}>
              {desk.shelves[id].label}
              <span>{shelves[id].filter((work) => !hidden.includes(work.id)).length}</span>
            </button>
          ))}
        </div>
        <Dropdown
          className={styles.hidden}
          summary={
            <>
              {desk.hidden.title}
              {hiddenWorks.length > 0 ? <span>{hiddenWorks.length}</span> : null}
            </>
          }
        >
          <div>
            {hiddenWorks.length > 0 ? (
              <ul>
                {hiddenWorks.map(({ id, title }) => (
                  <li key={id}>
                    <span>{title}</span>
                    <button
                      type="button"
                      aria-label={`${title}: geri getir`}
                      onClick={() => setHidden(hidden.filter((other) => other !== id))}
                    >
                      {desk.hidden.restore}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{desk.hidden.empty}</p>
            )}
          </div>
        </Dropdown>
      </div>

      <WorkSection
        {...shelf}
        arrangement="shelf"
        works={shelves[shelfId]}
        hidden={hidden}
        onHide={hide}
        cleared={desk.clearedShelf}
      />
    </>
  );
}
