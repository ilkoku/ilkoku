"use client";

import { useRef, useState, type DragEvent } from "react";

import { Dropdown } from "@/components/ui/Dropdown";
import { sections, writingDesk } from "@/content/writer";
import { dateTime } from "@/lib/format";
import { sectionKinds, type ItemKind, type SectionKind } from "@/lib/writer/sections";
import type { Outline } from "@/lib/writer/types";

import styles from "./outline.module.css";

const texts = writingDesk.outline;

export type OutlineActions = {
  open: (itemId: string) => void;
  addChapter: () => void;
  addSection: (kind: SectionKind) => void;
  reorder: (ids: string[], movedId: string) => void;
  remove: (itemId: string) => void;
  restore: (trashId: string) => void;
  emptyTrash: () => void;
};

type OutlinePanelProps = {
  /** Yalnız bölümlerin kelimeleri; künye gibi sayfalar sayılmaz. */
  totalWords: number;
  outline: Outline;
  currentId: string;
  savedAt: string;
  isBusy: boolean;
  /** Yayındaki kitapta silme ve geri yükleme okurlara kapatır; önce sorulur. */
  isPublished: boolean;
  actions: OutlineActions;
};

const labelOf = (kind: ItemKind) => (kind === "chapter" ? "Bölüm" : sections[kind].label);

type Closing = { kind: "remove" | "restore"; id: string; title: string };

export function OutlinePanel(props: OutlinePanelProps) {
  const { outline, totalWords, currentId, savedAt, isBusy, isPublished, actions } = props;
  const { items, trash } = outline;
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const trashDialog = useRef<HTMLDialogElement>(null);
  const emptyDialog = useRef<HTMLDialogElement>(null);
  const closingDialog = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState<Closing | null>(null);

  const ids = items.map(({ id }) => id);
  const place = ids.indexOf(currentId);
  const moveTo = (id: string, index: number) =>
    actions.reorder(ids.filter((other) => other !== id).toSpliced(index, 0, id), id);
  const step = (index: number) => {
    if (index >= 0 && index < ids.length) moveTo(currentId, index);
  };
  const run = ({ kind, id }: Closing) => {
    trashDialog.current?.close();
    actions[kind](id);
  };
  const start = (change: Closing) => {
    if (!isPublished) return run(change);
    setClosing(change);
    closingDialog.current?.showModal();
  };

  const onDrop = (event: DragEvent, targetId: string) => {
    event.preventDefault();
    if (draggedId && draggedId !== targetId) moveTo(draggedId, ids.indexOf(targetId));
    setDraggedId(null);
    setOverId(null);
  };

  return (
    <aside className={styles.panel} aria-label={texts.title} data-busy={isBusy} data-open={isOpen}>
      <header>
        <h2>
          {texts.title} <span>{items.length}</span>
        </h2>
        <button type="button" className={styles.toggle} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? texts.hide : texts.show}
        </button>
        <Dropdown className={styles.add} label={texts.add} summary="+">
          <div
            // Seçimden sonra menü kapanır; Dropdown yalnız bağlantılarda kendisi kapatır.
            onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
          >
            <button type="button" disabled={isBusy} onClick={actions.addChapter}>
              <strong>{texts.chapter.label}</strong>
              <small>{texts.chapter.description}</small>
            </button>
            <span>{texts.sections}</span>
            {sectionKinds.map((kind) => {
              const isAdded = [...items, ...trash].some((item) => item.kind === kind);
              return (
                <button key={kind} type="button" disabled={isBusy || isAdded} onClick={() => actions.addSection(kind)}>
                  <strong>{sections[kind].label}</strong>
                  <small>{isAdded ? texts.alreadyAdded : sections[kind].description}</small>
                </button>
              );
            })}
          </div>
        </Dropdown>
      </header>

      <p className={styles.total}>
        {texts.words}
        <strong>{totalWords.toLocaleString("tr-TR")} kelime</strong>
      </p>

      <ol>
        {items.map(({ id, kind, title, words, isAutomatic }, index) => (
          <li
            key={id}
            draggable={!isBusy}
            data-over={overId === id && draggedId !== id}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "move";
              setDraggedId(id);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setOverId(id);
            }}
            onDragEnd={() => {
              setDraggedId(null);
              setOverId(null);
            }}
            onDrop={(event) => onDrop(event, id)}
          >
            <button
              type="button"
              aria-current={id === currentId ? "true" : undefined}
              disabled={isBusy && id !== currentId}
              onClick={() => id !== currentId && actions.open(id)}
            >
              <span aria-hidden="true">⋮⋮</span>
              <span>{index + 1}</span>
              <span>
                <small>{labelOf(kind)}</small>
                <strong>{title || "Başlıksız"}</strong>
                <small>{isAutomatic ? "Otomatik" : `${words.toLocaleString("tr-TR")} kelime`}</small>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className={styles.move}>
        <button type="button" aria-disabled={isBusy || place <= 0} onClick={() => step(place - 1)}>
          ↑ Yukarı al
        </button>
        <button type="button" aria-disabled={isBusy || place === ids.length - 1} onClick={() => step(place + 1)}>
          ↓ Aşağı al
        </button>
      </div>
      <p className={styles.saved}>
        {texts.updated}: {dateTime(savedAt)}
      </p>
      <button
        type="button"
        className={styles.action}
        aria-disabled={isBusy}
        onClick={() => start({ kind: "remove", id: currentId, title: items[place]?.title ?? "" })}
      >
        ⌫ {texts.remove}
      </button>
      <button type="button" className={styles.action} onClick={() => trashDialog.current?.showModal()}>
        🗑 {texts.trash} <span>{trash.length}</span>
      </button>

      <dialog ref={trashDialog} className={styles.dialog} aria-label={texts.trash}>
        <h3>{texts.trash}</h3>
        <p>{trash.length > 0 ? texts.trashNote : texts.trashEmpty}</p>
        <ul>
          {trash.map(({ id, kind, title, trashedAt }) => (
            <li key={id}>
              <span>
                <strong>{title}</strong>
                <small>
                  {labelOf(kind)} · {dateTime(trashedAt)}
                </small>
              </span>
              <button type="button" disabled={isBusy} onClick={() => start({ kind: "restore", id, title })}>
                {texts.restore}
              </button>
            </li>
          ))}
        </ul>
        <form method="dialog">
          {trash.length > 0 ? (
            <button type="button" disabled={isBusy} onClick={() => emptyDialog.current?.showModal()}>
              {texts.empty}
            </button>
          ) : null}
          <button>Kapat</button>
        </form>
      </dialog>
      <dialog ref={closingDialog} className={styles.dialog} aria-label={closing?.kind === "restore" ? texts.restore : texts.remove}>
        <p>{closing ? texts.closing[closing.kind](closing.title) : null}</p>
        <form method="dialog">
          <button>Vazgeç</button>
          <button data-danger="true" onClick={() => closing && run(closing)}>
            {closing?.kind === "restore" ? texts.closing.confirmRestore : texts.closing.confirmRemove}
          </button>
        </form>
      </dialog>
      <dialog ref={emptyDialog} className={styles.dialog} aria-label={texts.empty}>
        <p>{texts.emptyQuestion}</p>
        <form method="dialog">
          <button>Vazgeç</button>
          <button data-danger="true" onClick={actions.emptyTrash}>
            {texts.empty}
          </button>
        </form>
      </dialog>
    </aside>
  );
}
