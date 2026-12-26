"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import { BookCover } from "@/components/book/BookCover";
import { BookPage } from "@/components/reading/BookPage";
import { writingDesk } from "@/content/writer";
import type { Manuscript } from "@/lib/reading/book";
import { toAuthorPage, type Layout } from "@/lib/reading/layout";
import { toParagraphs } from "@/lib/reading/manuscript";
import { defaultPreferences } from "@/lib/reading/preferences";
import { fitsSpread, layOutSheet, type Screen } from "@/lib/reading/sheet";
import type { ItemText } from "@/lib/writer/types";

import styles from "./preview.module.css";

const texts = writingDesk.publication;

export type MeasuredItem = ItemText & { layout: Layout };

type PublishPreviewProps = {
  work: { slug: string; title: string; coverUrl: string | null };
  items: MeasuredItem[];
  /** Yayına engel olan eksik; varsa onay düğmesi kapalıdır. */
  obstacle: string;
  error: string;
  /** Yayını durdurmayan ama yazarın bilmesi gerekenler. */
  notes: string[];
  /** Kitap zaten yayındaydı; okurlar yeni halini görecek. */
  isUpdate: boolean;
  isPublishing: boolean;
  isPublished: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

/** Kitabın sayfalarını okuma ekranının kendi bileşenine verilecek hale getirir. */
function toPages(items: MeasuredItem[]) {
  let number = 1;
  return items.flatMap(({ id, kind, title, content, formatting, layout }) => {
    const first = number;
    number += layout.pageEnds.length;
    const manuscript: Manuscript = {
      item: {
        id,
        title,
        label: title,
        chapter: kind === "chapter" ? 1 : null,
        path: "",
        startPage: first,
        isContents: kind === "toc",
        isLocked: false,
        marksId: id,
      },
      paragraphs: toParagraphs(content, formatting, { ends: layout.pageEnds, first }),
      authorPage: toAuthorPage(layout),
    };
    return layout.pageEnds.map((_, column) => ({ manuscript, column, number: first + column }));
  });
}

/** Kitap açıkken görünen sayfalar: tek sayılar sağda, çift sayılar solda. Dar ekranda tek sayfa. */
function openAt(place: number, isSpread: boolean) {
  if (!isSpread) return [place];
  const left = place % 2 === 0 ? place : place - 1;
  return [left, left + 1];
}

/** Okurun göreceği kitap, kapaktan başlayarak; yazar burada onaylayınca yayınlanır. */
export function PublishPreview(props: PublishPreviewProps) {
  const { work, items, obstacle, error, notes, isPublishing, isPublished, onConfirm, onClose } = props;
  const [isUpdate] = useState(props.isUpdate);
  const doneTitle = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<Screen | null>(null);
  /** Açık sayfanın numarası; 0 kapaktır. */
  const [place, setPlace] = useState(0);
  const pages = useMemo(() => toPages(items), [items]);

  useEffect(() => {
    dialog.current?.showModal();
    const measure = () => {
      if (stage.current) setScreen({ width: stage.current.clientWidth, height: window.innerHeight });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    if (isPublished) doneTitle.current?.focus();
  }, [isPublished]);

  const isSpread = screen !== null && fitsSpread(screen);
  const open = place === 0 ? [] : openAt(place, isSpread).filter((number) => number >= 1 && number <= pages.length);
  const previous = place === 0 ? -1 : (open.at(0) ?? 1) - 1;
  const next = place === 0 ? 1 : (open.at(-1) ?? pages.length) + 1;
  const turnTo = (number: number) => {
    if (number >= 0 && number <= pages.length) setPlace(number);
  };
  const page = place > 0 ? pages[place - 1] : null;

  return (
    <dialog
      ref={dialog}
      className={styles.preview}
      aria-label={texts.title}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLSelectElement) return;
        if (event.key === "ArrowRight") turnTo(next);
        if (event.key === "ArrowLeft") turnTo(previous);
      }}
    >
      <div className={styles.bar}>
        <button type="button" onClick={() => dialog.current?.close()}>
          {texts.back}
        </button>
        <p>
          <Image src={logo} alt="" sizes="56px" />
          {texts.title}
        </p>
        {isPublished ? null : (
          <button
            type="button"
            className={styles.confirm}
            aria-disabled={isPublishing || Boolean(obstacle)}
            onClick={() => {
              if (!isPublishing && !obstacle) onConfirm();
            }}
          >
            {isPublishing ? "Yayınlanıyor…" : texts.confirm}
          </button>
        )}
      </div>
      {isPublished ? (
        <section className={styles.done} role="status">
          <div className={styles.cover}>
            <BookCover work={work} />
          </div>
          <h2 ref={doneTitle} tabIndex={-1}>
            {isUpdate ? texts.updatedTitle : texts.doneTitle}
          </h2>
          <p>{isUpdate ? texts.updatedText : texts.doneText}</p>
          <p>
            <Link className={styles.confirm} href={`/kitap/${work.slug}`} replace>
              {texts.open}
            </Link>
            <Link href="/geri-bildirimler" replace>{texts.feedback}</Link>
          </p>
        </section>
      ) : (
        <>
          <div className={styles.columns}>
            <section>
              <p>{texts.eyebrow}</p>
              <h2>{page ? page.manuscript.item.title : texts.cover}</h2>
              <p>{texts.text}</p>
              {error || obstacle ? <p role="alert">{error || obstacle}</p> : null}
              {place === 0 && notes.length > 0 ? (
                <ul aria-label={texts.notes}>
                  {notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              ) : null}
            </section>
            <div className={styles.stage} ref={stage}>
              {page && screen ? (
                <div className={styles.book} data-spread={isSpread || undefined} data-side={open.length === 1 ? (place % 2 === 0 ? "left" : "right") : undefined}>
                  {open.map((number) => {
                    const shown = pages[number - 1];
                    const { item } = shown.manuscript;
                    return (
                      <div key={`${number % 2}-${item.id}`} className={number % 2 === 0 ? styles.left : styles.right}>
                        <BookPage
                          {...shown}
                          sheet={layOutSheet(screen, defaultPreferences, null, isSpread ? 2 : 1)}
                          bookTitle={work.title}
                          watermark={texts.watermark}
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className={styles.cover}>
                  <BookCover work={work} />
                </div>
              )}
            </div>
          </div>
          <nav aria-label={texts.outline}>
            <button type="button" aria-disabled={previous < 0} onClick={() => turnTo(previous)}>
              ← Önceki
            </button>
            <label>
              <span>{texts.outline}</span>
              <select
                value={page?.manuscript.item.startPage ?? 0}
                onChange={(event) => setPlace(Number(event.target.value))}
              >
                <option value={0}>{texts.cover}</option>
                {pages
                  .filter(({ column }) => column === 0)
                  .map(({ number, manuscript }) => (
                    <option key={number} value={number}>
                      {manuscript.item.title}
                    </option>
                  ))}
              </select>
              <small aria-live="polite">
                {page ? `Sayfa ${open.join("–")} / ${pages.length}` : `${pages.length} sayfa`}
              </small>
            </label>
            <button type="button" aria-disabled={next > pages.length} onClick={() => turnTo(next)}>
              Sonraki →
            </button>
          </nav>
        </>
      )}
    </dialog>
  );
}
