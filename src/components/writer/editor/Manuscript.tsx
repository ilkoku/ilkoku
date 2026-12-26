"use client";

import { Selection, type EditorState } from "prosemirror-state";
import { EditorView } from "prosemirror-view";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

import { sections, writingDesk as texts } from "@/content/writer";
import { toDocument } from "@/lib/writer/editor/document";
import { cropOf, geometryOf, lengthOf, readableStyle, sheetGap, textStyle } from "@/lib/writer/editor/paging";
import type { Preferences } from "@/lib/writer/editor/preferences";
import { createState, type CaretLine, type Pages } from "@/lib/writer/editor/view";
import type { ItemText } from "@/lib/writer/types";

import styles from "./manuscript.module.css";

type ManuscriptProps = {
  /** Kâğıdı ve sayfa düğmelerini tutan kutu; daktilo bunu kaydırır. */
  frame: RefObject<HTMLDivElement | null>;
  item: ItemText;
  workTitle: string;
  title: string;
  /** Boş bölümde duran davet. */
  opening: string;
  /** İmleç metnin sonunda başlar. */
  startsAtEnd: boolean;
  preferences: Preferences;
  /** Okunaklı yazı yalnız ekrandadır; yayınlanan sayfalar yazarın seçtiği yazıyla ölçülür. */
  isReadable: boolean;
  hasLineGuide: boolean;
  onTitle: (title: string) => void;
  /** Yazı alanı kurulunca ve her değişiklikte. */
  onChange: (view: EditorView, state: EditorState, isEdited: boolean) => void;
  /** Klavyeden gelen harf; büyük harf tuşu takılıysa büyüğü döner. */
  onText: (text: string) => string;
};

/** Uzun başlık küçülerek tek satırda kalır. */
const titleSize = (title: string, width: number) => Math.max(15, Math.min(38, width / (0.59 * Math.max(1, title.length))));

/** Yazılan satırın arkasındaki şerit. */
function placeGuide(guide: HTMLElement | null, { top, height }: CaretLine) {
  if (!guide) return;
  guide.style.top = `${top}px`;
  guide.style.height = `${height}px`;
}

/** Kâğıt: başlık, sayfalara bölünen metin ve sayfa çevirme düğmeleri. Başka parçaya geçince yeniden kurulur. */
export function Manuscript(props: ManuscriptProps) {
  const { frame, item, workTitle, title, opening, startsAtEnd, preferences, isReadable, hasLineGuide } = props;
  const { onTitle, onChange, onText } = props;
  const stack = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const guide = useRef<HTMLDivElement>(null);
  const editor = useRef<EditorView>(null);
  const [available, setAvailable] = useState(0);
  const [{ count, current }, setPages] = useState<Pages>({ count: 1, current: 0 });

  const { width, font, lineHeight, view: display, zoom, spellcheck } = preferences;
  const [geometry, setGeometry] = useState(() => geometryOf(preferences));
  const [measuredFor, setMeasuredFor] = useState({ width, font, lineHeight });
  if (measuredFor.width !== width || measuredFor.font !== font || measuredFor.lineHeight !== lineHeight) {
    setMeasuredFor({ width, font, lineHeight });
    setGeometry(geometryOf(preferences));
  }

  const { page } = geometry;
  const crop = available > 0 ? cropOf(geometry, available) : 0;
  const visibleWidth = page.width - crop * 2;
  const fit = available > 0 ? Math.min(1, available / visibleWidth) : 1;
  const scale = (fit * zoom) / 100;
  const step = page.height + sheetGap;
  const isBook = display === "book";
  const transformAt = (sheet: number) => `scale(${scale}) translate(${-crop}px, ${isBook ? -sheet * step : 0}px)`;

  const latest = useRef({ geometry, scale, transformAt, onChange, onText });
  useLayoutEffect(() => {
    latest.current = { geometry, scale, transformAt, onChange, onText };
  });

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => setAvailable(contentRect.width));
    if (frame.current) observer.observe(frame.current);
    return () => observer.disconnect();
  }, [frame]);

  useEffect(() => {
    if (!host.current) return;
    const { content, formatting, kind, isAutomatic } = item;
    const state = createState({
      document: toDocument(content, formatting),
      canFormat: kind === "chapter",
      placeholder: kind === "chapter" ? opening : sections[kind].placeholder,
      sheet: () => latest.current,
      onPages: (pages, line) => {
        placeGuide(guide.current, line);
        // Tarayıcı imleci görünür kılmaya çalışmadan önce doğru kâğıt yerinde olmalı.
        if (stack.current) stack.current.style.transform = latest.current.transformAt(pages.current);
        setPages((known) => (known.count === pages.count && known.current === pages.current ? known : pages));
      },
    });
    const view = new EditorView(host.current, {
      state,
      editable: () => !isAutomatic,
      attributes: {
        class: styles.text,
        lang: "tr",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Metin",
        ...(kind === "chapter" ? { "aria-description": texts.typewriter.keyboardNote } : {}),
      },
      handleTextInput: (current, from, to, typed) => {
        const text = latest.current.onText(typed);
        if (text === typed) return false;
        current.dispatch(current.state.tr.insertText(text, from, to).scrollIntoView());
        return true;
      },
      dispatchTransaction: (transaction) => {
        const next = view.state.apply(transaction);
        view.updateState(next);
        latest.current.onChange(view, next, transaction.docChanged);
      },
    });
    editor.current = view;
    latest.current.onChange(view, state, false);
    if (startsAtEnd) {
      view.focus();
      view.dispatch(view.state.tr.setSelection(Selection.atEnd(view.state.doc)).scrollIntoView());
    }
    return () => {
      editor.current = null;
      view.destroy();
    };
    // `item` yalnız ilk metni verir; parça değişince bileşen `key` ile yeniden kurulur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Kâğıdın ölçüsü, yazısı ya da büyütmesi değişince sayfalar yeniden kurulur; şerit de yerini bulur.
  useEffect(() => {
    editor.current?.updateState(editor.current.state);
  }, [geometry, scale, isBook, isReadable, hasLineGuide]);

  useEffect(() => {
    editor.current?.dom.setAttribute("spellcheck", String(spellcheck));
  }, [spellcheck]);

  // Yazı tipi sonradan yüklenirse satırlar kayar.
  useEffect(() => {
    void document.fonts.ready.then(() => editor.current?.updateState(editor.current.state));
  }, [isReadable]);

  const total = page.firstBody.top + lengthOf(count, geometry) + page.continuationBody.top;

  return (
    <div className={styles.frame} ref={frame} data-writing="true">
      <div
        className={styles.window}
        data-view={display}
        data-cropped={crop > 0}
        style={{ width: visibleWidth * scale, height: (isBook ? page.height : total) * scale }}
      >
        <div
          ref={stack}
          className={styles.stack}
          style={{ width: page.width, height: total, transform: transformAt(current) }}
        >
          {Array.from({ length: count }, (_, index) => (
            <div key={index} className={styles.sheet} style={{ top: index * step, height: page.height }}>
              <span>{index + 1}</span>
            </div>
          ))}
          <header className={styles.heading} style={{ left: page.firstBody.left, width: page.firstBody.width }}>
            <p>{workTitle}</p>
            <input
              value={title}
              maxLength={200}
              readOnly={item.isAutomatic}
              aria-label="Başlık"
              style={{ fontSize: titleSize(title, page.firstBody.width) }}
              onChange={(event) => onTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                editor.current?.focus();
              }}
            />
            <small>{item.isAutomatic ? texts.automatic : texts.titleNote}</small>
          </header>
          {hasLineGuide ? (
            <div
              ref={guide}
              className={styles.guide}
              style={{ left: page.firstBody.left, width: page.firstBody.width, marginTop: page.firstBody.top }}
            />
          ) : null}
          <div
            ref={host}
            className={styles.host}
            style={{
              top: page.firstBody.top,
              left: page.firstBody.left,
              width: page.firstBody.width,
              ...textStyle(geometry),
              ...(isReadable ? readableStyle(geometry) : null),
            }}
          />
        </div>
      </div>
      {isBook ? (
        <nav className={styles.pager} aria-label="Sayfa çevirme">
          <button
            type="button"
            aria-label="Önceki sayfa"
            disabled={current === 0}
            onClick={() => setPages({ count, current: current - 1 })}
          >
            ‹
          </button>
          <span aria-live="polite">
            {current + 1} / {count}
          </span>
          <button
            type="button"
            aria-label="Sonraki sayfa"
            disabled={current >= count - 1}
            onClick={() => setPages({ count, current: current + 1 })}
          >
            ›
          </button>
        </nav>
      ) : null}
    </div>
  );
}
