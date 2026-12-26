"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

import { readingPage } from "@/content/reader";
import { isPointMark, noteLimit, type Mark } from "@/lib/reading/marks";
import { toolboxKey, toolboxSchema } from "@/lib/reading/preferences";
import { useStored } from "@/lib/use-stored";

import { ToolIcon } from "./ToolIcon";
import styles from "./mark-tools.module.css";
import type { Marks, MarkTool, NoteDraft } from "./use-marks";

const { marks: texts } = readingPage;
const tools = Object.entries(texts.tools) as [MarkTool, { label: string; short?: string; hint: string }][];

type MarkToolsProps = {
  marks: Marks;
  isOpen: boolean;
  onClose: () => void;
  /** Kitabın yanındaki boşlukta durur; boşluk yoksa alt çubuğun yerini alır. Yazıyı ikisinde de örtmez. */
  place: "side" | "strip";
  onShow: (mark: Mark) => void;
  /** Eldeki aracı açık sayfanın başına koyar; klavyeyle okuyan metne dokunamaz. */
  onMarkPage: () => void;
  /** Kitabın bulunduğu bölüm; ekrandan çıkınca kutu altındaki formları örtmemek için gizlenir. */
  stage: RefObject<HTMLElement | null>;
};

/** Tutamacın ok tuşlarıyla her basışta gittiği yol, piksel. */
const keyStep = 24;
const arrowSteps: Record<string, [number, number]> = {
  ArrowLeft: [-keyStep, 0],
  ArrowRight: [keyStep, 0],
  ArrowUp: [0, -keyStep],
  ArrowDown: [0, keyStep],
};

/** Aracın adı; alt şeritte uzun adın kısası görünür, ekran okuyucu tamamını duyar. */
function ToolName({ label, short }: { label: string; short?: string }) {
  if (!short) return <span>{label}</span>;
  return (
    <>
      <span className={styles.full}>{label}</span>
      <span className={styles.short} aria-hidden="true">
        {short}
      </span>
    </>
  );
}

/** Kişisel işaret kutusu: araçlar, not yazma yeri ve bölümdeki işaretlerin listesi. Tutamacından taşınır. */
export function MarkTools({ marks, isOpen, onClose, place, onShow, onMarkPage, stage }: MarkToolsProps) {
  const [isListOpen, setIsListOpen] = useState(false);
  const [saved, setSaved] = useStored(toolboxKey, toolboxSchema, null);
  const [moving, setMoving] = useState<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLElement>(null);
  const grip = useRef({ x: 0, y: 0 });
  const { tool, draft, selection, message, isBusy } = marks;
  const isShown = isOpen || draft !== null;
  const [isAway, setIsAway] = useState(false);

  useEffect(() => {
    if (!stage.current) return;
    const observer = new IntersectionObserver(([{ isIntersecting }]) => setIsAway(!isIntersecting), {
      rootMargin: "-20% 0px -45% 0px",
    });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, [stage]);

  const position = moving ?? saved;

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    const corner = box.current?.getBoundingClientRect();
    if (!corner) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    grip.current = { x: event.clientX - corner.left, y: event.clientY - corner.top };
    setMoving({ x: corner.left, y: corner.top });
  };
  const onPointerMove = (event: PointerEvent) => {
    if (moving) setMoving({ x: event.clientX - grip.current.x, y: event.clientY - grip.current.y });
  };
  const onGripKey = (event: KeyboardEvent) => {
    const step = arrowSteps[event.key];
    const corner = box.current?.getBoundingClientRect();
    if (!step || !corner) return;
    event.preventDefault();
    // Ok tuşu kutuyu taşırken kitabın sayfasını çevirmesin.
    event.stopPropagation();
    setSaved({ x: Math.max(0, corner.left + step[0]), y: Math.max(0, corner.top + step[1]) });
  };
  const onPointerUp = () => {
    if (moving) setSaved(moving);
    setMoving(null);
  };

  if (!isShown) return null;

  return (
    <aside
      ref={box}
      className={styles.box}
      hidden={isAway && draft === null}
      aria-label={texts.title}
      data-place={place}
      data-wide={draft !== null || isListOpen}
      data-moved={position !== null}
      style={position ? ({ "--x": `${position.x}px`, "--y": `${position.y}px` } as CSSProperties) : undefined}
    >
      <header>
        <button
          type="button"
          className={styles.grip}
          aria-label={texts.move}
          onPointerDown={onPointerDown}
          onKeyDown={onGripKey}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          ⋮⋮
        </button>
        <p>
          <strong>{texts.title}</strong>
          <small>{texts.note}</small>
        </p>
        <button
          type="button"
          aria-label={texts.close}
          onClick={() => {
            marks.close();
            onClose();
          }}
        >
          ×
        </button>
      </header>

      {/* Not yazılırken araçlar yerini yazı kutusuna bırakır. */}
      <div className={styles.tools} hidden={draft !== null}>
        {tools.map(([name, { label, short, hint }]) => (
          <button
            key={name}
            type="button"
            title={hint}
            aria-pressed={tool === name}
            disabled={isBusy}
            onClick={() => marks.pick(name)}
          >
            <ToolIcon name={name} />
            <ToolName label={label} short={short} />
          </button>
        ))}
        <button type="button" aria-expanded={isListOpen} onClick={() => setIsListOpen(!isListOpen)}>
          <ToolIcon name="list" />
          <ToolName label={texts.list.label} short={texts.list.short} />
        </button>
      </div>
      {selection && !draft ? (
        <button type="button" className={styles.apply} disabled={isBusy} onClick={() => marks.applySelection(selection)}>
          {texts.apply}
        </button>
      ) : null}
      {tool && isPointMark(tool) ? (
        <button type="button" className={styles.apply} disabled={isBusy} onClick={onMarkPage}>
          {texts.pageStart}
        </button>
      ) : null}
      {draft ? <NoteEditor key={"id" in draft ? draft.id : "new"} draft={draft} marks={marks} /> : null}
      {isListOpen ? <MarkList marks={marks} onShow={onShow} /> : null}
      <p role="status">{message ?? (tool ? texts.tools[tool].hint : texts.idle)}</p>
    </aside>
  );
}

function NoteEditor({ draft, marks }: { draft: NoteDraft; marks: Marks }) {
  const [note, setNote] = useState(draft.note);
  const { composer } = texts;
  const isReady = note.trim() !== "" && !marks.isBusy;
  const save = () => marks.saveNote(note.trim());

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && isReady) save();
  };

  return (
    <div className={styles.composer}>
      <strong>{composer.title}</strong>
      <blockquote>{draft.text}</blockquote>
      <textarea
        autoFocus
        rows={4}
        aria-label={composer.title}
        maxLength={noteLimit}
        placeholder={composer.placeholder}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        onKeyDown={onKeyDown}
      />
      <div>
        <button type="button" disabled={!isReady} onClick={save}>
          {composer.save}
        </button>
        {"id" in draft ? (
          <button type="button" disabled={marks.isBusy} onClick={() => marks.remove(draft.id)}>
            {composer.remove}
          </button>
        ) : null}
        <button type="button" onClick={marks.close}>
          {composer.cancel}
        </button>
      </div>
    </div>
  );
}

function MarkList({ marks: { marks, isBusy, remove, clear }, onShow }: Pick<MarkToolsProps, "marks" | "onShow">) {
  const [isAsking, setIsAsking] = useState(false);
  const { list } = texts;
  if (marks.length === 0) return <p className={styles.empty}>{list.empty}</p>;
  const sorted = marks.toSorted((first, second) => (first.place?.start ?? Infinity) - (second.place?.start ?? Infinity));

  return (
    <div className={styles.list}>
      <strong>{list.count(marks.length)}</strong>
      <ul>
        {sorted.map((mark) => (
          <li key={mark.id}>
            <button type="button" disabled={!mark.place} onClick={() => onShow(mark)}>
              <strong>{list.kinds[mark.type]}</strong>
              <span>{mark.note ?? mark.text}</span>
              {mark.place ? null : <small>{list.lost}</small>}
            </button>
            <button type="button" aria-label={list.remove} disabled={isBusy} onClick={() => remove(mark.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>
      {isAsking ? (
        <div role="group" aria-label={list.confirm}>
          <span>{list.confirm}</span>
          <button type="button" disabled={isBusy} onClick={clear}>
            {list.yes}
          </button>
          <button type="button" onClick={() => setIsAsking(false)}>
            {list.no}
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setIsAsking(true)}>
          {list.clear}
        </button>
      )}
    </div>
  );
}
