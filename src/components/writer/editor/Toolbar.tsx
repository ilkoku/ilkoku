"use client";

import { redo, redoDepth, undo, undoDepth } from "prosemirror-history";
import type { Command, EditorState } from "prosemirror-state";
import type { EditorView } from "prosemirror-view";
import { useId, useState, type ReactNode } from "react";

import { Dropdown } from "@/components/ui/Dropdown";
import { writingDesk } from "@/content/writer";
import { countWords } from "@/lib/words";
import { changeIndent, changeSize, formatAt, insertSceneBreak, marksAt, setParagraph, sizeAt, toggle } from "@/lib/writer/editor/commands";
import type { TextMark } from "@/lib/writer/editor/document";
import { defaultPreferences, fonts, lineHeights, views, widths, zooms, type Preferences } from "@/lib/writer/editor/preferences";

import { FindPanel } from "./FindPanel";
import styles from "./toolbar.module.css";
import { useHeightVariable } from "./use-height-variable";

const texts = writingDesk.tools;

type ToolbarProps = {
  view: EditorView | null;
  state: EditorState | null;
  canFormat: boolean;
  preferences: Preferences;
  onPreferences: (preferences: Preferences) => void;
  /** Dikkat Modunun menüsünde mi duruyor? */
  isInMenu: boolean;
  onFocusMode: () => void;
};

const textMarks: { mark: TextMark; label: string; sign: ReactNode }[] = [
  { mark: "bold", label: "Kalın", sign: <b>B</b> },
  { mark: "italic", label: "İtalik", sign: <i>I</i> },
  { mark: "underline", label: "Altı çizili", sign: <u>U</u> },
];

function Choice<Value extends string>(props: {
  label: string;
  value: Value;
  options: [string, string][];
  disabled?: boolean;
  onChange: (value: Value) => void;
}) {
  const { label, value, options, disabled, onChange } = props;
  return (
    <label className={styles.group}>
      <span>{label}</span>
      <select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value as Value)}>
        {options.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

function Stepper(props: {
  label: string;
  value: string;
  less: { sign: ReactNode; label: string; disabled: boolean };
  more: { sign: ReactNode; label: string; disabled: boolean };
  onStep: (step: 1 | -1) => void;
  hidesLabel?: boolean;
}) {
  const { label, value, less, more, onStep, hidesLabel } = props;
  const button = ({ sign, label: name, disabled }: typeof less, step: 1 | -1) => (
    <button type="button" aria-label={name} title={name} disabled={disabled} onClick={() => onStep(step)}>
      {sign}
    </button>
  );
  return (
    <div className={styles.group} role="group" aria-label={label}>
      {hidesLabel ? null : <span>{label}</span>}
      {button(less, -1)}
      <output>{value}</output>
      {button(more, 1)}
    </div>
  );
}

const namesOf = (options: Record<string, { label: string }>) =>
  Object.entries(options).map(([id, { label }]): [string, string] => [id, label]);

export function Toolbar(props: ToolbarProps) {
  const { view, state, canFormat, preferences, onPreferences, isInMenu, onFocusMode } = props;
  const [isFinding, setIsFinding] = useState(false);
  const findId = useId();
  // Düzenleyici hazır olana dek duran boş çubuk da aynı öğedir; ölçü ikisinde de sürer.
  const root = useHeightVariable<HTMLDivElement>("--tools-height");
  if (!view || !state) return <div ref={root} className={styles.toolbar} aria-hidden="true" />;

  const change = (part: Partial<Preferences>) => onPreferences({ ...preferences, ...part });
  const run = (command: Command) => {
    command(view.state, view.dispatch, view);
    view.focus();
  };
  // Düğmeye basınca yazıdaki seçim kaybolmasın.
  const keepSelection = {
    onMouseDown: (event: React.MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("button, summary")) event.preventDefault();
    },
  };

  const closeFind = () => {
    setIsFinding(false);
    view.focus();
  };

  const format = formatAt(state);
  const marks = marksAt(state);
  const { from, to, empty } = state.selection;
  const selected = empty ? "" : state.doc.textBetween(from, to, "\n");
  const lineHeight = preferences.lineHeight;
  const stepLineHeight = (step: 1 | -1) => {
    const next = Math.round((lineHeight + step * lineHeights.step) * 100) / 100;
    change({ lineHeight: Math.min(lineHeights.max, Math.max(lineHeights.min, next)) });
  };

  return (
    <div
      ref={root}
      className={styles.toolbar}
      data-menu={isInMenu}
      role="toolbar"
      aria-label={texts.label}
      {...keepSelection}
    >
      <div className={styles.row}>
        <Stepper
          label="Yazı boyutu"
          hidesLabel
          value={String(sizeAt(state))}
          less={{ sign: "A−", label: "Yazıyı küçült", disabled: !canFormat }}
          more={{ sign: "A+", label: "Yazıyı büyüt", disabled: !canFormat }}
          onStep={(step) => run(changeSize(step))}
        />
        <div className={styles.group} role="group" aria-label="Harf biçimi" title={canFormat ? undefined : writingDesk.noFormat}>
          {textMarks.map(({ mark, label, sign }) => (
            <button
              key={mark}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={marks.some(({ type }) => type.name === mark)}
              disabled={!canFormat}
              onClick={() => run(toggle(mark))}
            >
              {sign}
            </button>
          ))}
        </div>
        <Choice
          label="Biçim"
          value={format.style}
          disabled={!canFormat}
          options={Object.entries(texts.styles)}
          onChange={(style) => run(setParagraph(() => ({ style })))}
        />
        <div className={styles.group} role="group" aria-label="Liste">
          <span>Liste</span>
          {(["bullet", "number"] as const).map((list) => (
            <button
              key={list}
              type="button"
              aria-label={list === "bullet" ? "Madde işaretli liste" : "Numaralı liste"}
              aria-pressed={format.list === list}
              disabled={!canFormat}
              onClick={() => run(setParagraph(() => ({ list: format.list === list ? "none" : list })))}
            >
              {list === "bullet" ? "•" : "1."}
            </button>
          ))}
        </div>
        <Choice
          label="Hizala"
          value={format.alignment}
          disabled={!canFormat}
          options={Object.entries(texts.alignments)}
          onChange={(alignment) => run(setParagraph(() => ({ alignment })))}
        />
        <div className={styles.group} role="group" aria-label="Girinti">
          <span>Girinti</span>
          <button
            type="button"
            aria-label="Girintiyi azalt"
            disabled={!canFormat || format.indent === 0}
            onClick={() => run(changeIndent(-1))}
          >
            ←
          </button>
          <button type="button" aria-label="Girintiyi artır" disabled={!canFormat} onClick={() => run(changeIndent(1))}>
            →
          </button>
        </div>
        <div className={styles.group} role="group" aria-label="Geri al ve yinele">
          <button type="button" aria-label="Geri al" disabled={undoDepth(state) === 0} onClick={() => run(undo)}>
            ↶
          </button>
          <button type="button" aria-label="Yinele" disabled={redoDepth(state) === 0} onClick={() => run(redo)}>
            ↷
          </button>
        </div>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={isFinding}
          aria-controls={findId}
          onClick={() => setIsFinding(!isFinding)}
        >
          {texts.find}
        </button>
        <button type="button" className={styles.toggle} disabled={!canFormat} onClick={() => run(insertSceneBreak)}>
          {texts.sceneBreak}
        </button>
        <Dropdown className={styles.display} summary={texts.display}>
          <div>
            <Choice label="Yazı tipi" value={preferences.font} options={namesOf(fonts)} onChange={(font) => change({ font })} />
            <Stepper
              label="Satır"
              value={lineHeight.toFixed(2)}
              less={{ sign: "−", label: "Satır aralığını azalt", disabled: lineHeight <= lineHeights.min }}
              more={{ sign: "+", label: "Satır aralığını artır", disabled: lineHeight >= lineHeights.max }}
              onStep={stepLineHeight}
            />
            <Choice label="Sayfa" value={preferences.width} options={namesOf(widths)} onChange={(width) => change({ width })} />
            <Choice
              label="Görünüm"
              value={preferences.view}
              options={Object.entries(views)}
              onChange={(next) => change({ view: next })}
            />
            <Stepper
              label="Yakınlaştır"
              value={`%${preferences.zoom}`}
              less={{ sign: "−", label: "Uzaklaştır", disabled: preferences.zoom <= zooms.min }}
              more={{ sign: "+", label: "Yakınlaştır", disabled: preferences.zoom >= zooms.max }}
              onStep={(step) => change({ zoom: preferences.zoom + step * zooms.step })}
            />
            <button
              type="button"
              className={styles.toggle}
              aria-pressed={preferences.spellcheck}
              onClick={() => change({ spellcheck: !preferences.spellcheck })}
            >
              Yazım Denetimi · {preferences.spellcheck ? "Açık" : "Kapalı"}
            </button>
            <button type="button" className={styles.toggle} onClick={() => onPreferences(defaultPreferences)}>
              Sıfırla
            </button>
          </div>
        </Dropdown>
        <output className={styles.selection}>
          <span>{selected ? `${countWords(selected).toLocaleString("tr-TR")} kelime` : texts.noSelection}</span>
          <span>{selected ? `${selected.length.toLocaleString("tr-TR")} karakter` : "—"}</span>
        </output>
        {isInMenu ? null : (
          <button type="button" className={styles.focus} onClick={onFocusMode}>
            <span aria-hidden="true">◉</span> {texts.focus}
          </button>
        )}
      </div>
      <div id={findId}>{isFinding ? <FindPanel view={view} state={state} onClose={closeFind} /> : null}</div>
    </div>
  );
}
