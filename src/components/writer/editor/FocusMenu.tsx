"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { writingDesk } from "@/content/writer";

import styles from "./focus-menu.module.css";
import { useFullScreen } from "./use-full-screen";

const texts = writingDesk.focusMenu;
const markStays = 2500;

type FocusMenuProps = {
  /** Kayıt durumu ve sayılar. */
  summary: ReactNode;
  isSaving: boolean;
  onSave: () => void;
  onLeave: () => void;
  /** Menü kapanınca yazıya dönülür. */
  onReturn: () => void;
  sections: { title: string; content: ReactNode }[];
};

/**
 * Dikkat Modunun tek aracı. Fare kıpırdayınca köşede silik bir işaret belirir; Escape de açar.
 * Yazarken görünmez, klavyeyle her zaman ulaşılır.
 */
export function FocusMenu({ summary, isSaving, onSave, onLeave, onReturn, sections }: FocusMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isNear, setIsNear] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const fullScreen = useFullScreen();

  useEffect(() => {
    let timer = 0;
    const onMove = ({ pointerType }: PointerEvent) => {
      if (pointerType !== "mouse") return;
      setIsNear(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIsNear(false), markStays);
    };
    const onKeyDown = () => setIsNear(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(!isOpen);
      if (isOpen) onReturn();
    };
    const onPointerDown = ({ target }: PointerEvent) => {
      if (isOpen && target instanceof Node && !box.current?.contains(target)) setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, onReturn]);

  useEffect(() => {
    if (isOpen) panel.current?.focus();
  }, [isOpen]);

  return (
    <div ref={box} className={styles.box} data-tools="true" data-near={isNear || isOpen}>
      <button type="button" className={styles.mark} aria-expanded={isOpen} aria-label={texts.open} onClick={() => setIsOpen(!isOpen)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 8h14M5 12h14M5 16h14" />
        </svg>
      </button>
      {isOpen ? (
        <div ref={panel} className={styles.panel} role="dialog" aria-label={texts.title} tabIndex={-1}>
          <div className={styles.summary}>{summary}</div>
          <div className={styles.actions}>
            <button type="button" disabled={isSaving} onClick={onSave}>
              {texts.save}
            </button>
            {fullScreen.isFull === null ? null : (
              <button type="button" onClick={fullScreen.toggle}>
                {fullScreen.isFull ? texts.smallScreen : texts.fullScreen}
              </button>
            )}
            <button type="button" onClick={onLeave}>
              {texts.leave}
            </button>
          </div>
          {sections.map(({ title, content }) => (
            <details key={title} name="dikkat-modu">
              <summary>{title}</summary>
              <div>{content}</div>
            </details>
          ))}
        </div>
      ) : null}
    </div>
  );
}
