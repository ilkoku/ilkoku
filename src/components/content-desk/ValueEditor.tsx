"use client";

import { useState, type ReactNode } from "react";

import { editor as texts, fieldName, imageSides, sectionName, sectionNames } from "@/content/cms/texts";
import { blankOf, moveItem, replaceAt, rulesOf, titleOf } from "@/lib/content/edit";
import { findWords } from "@/lib/content/search";
import {
  isDesignField,
  isImageField,
  isLibraryImage,
  isLinkField,
  isList,
  isObject,
  type TextValue,
} from "@/lib/content/text";

import styles from "./editor.module.css";
import { ImageField } from "./ImageField";

export type LibraryImage = { id: string; title: string; alt: string };

type EditorProps = {
  name: string;
  value: TextValue;
  /** Koddaki özgün metin; değişen alanı göstermek ve geri almak için. */
  original?: TextValue;
  sample?: TextValue;
  images: LibraryImage[];
  /** Doluysa yalnız bu sözün geçtiği alanlar görünür. */
  query: string;
  onChange: (value: TextValue) => void;
};

/** Metnin yapısına göre kendini kuran düzenleyici: yazı, görsel, liste ve iç içe bölümler. */
export function ValueEditor(props: EditorProps) {
  const { name, value, query } = props;
  if (query && findWords(value, query) === null) return null;
  if (typeof value === "string")
    return isImageField(name, value) ? <PathImage {...props} value={value} /> : <Words {...props} value={value} />;
  if (typeof value === "boolean") return <Choice {...props} value={value} />;
  if (isLibraryImage(value)) return <ImageField {...props} image={value} onChange={props.onChange} />;
  if (isList(value)) return <Items {...props} value={value} />;
  if (isObject(value)) return <Fields {...props} value={value} />;
  return null;
}

const isLong = (text: string) => text.length > 90 || text.includes("\n");

function Words({ name, value, original, onChange }: EditorProps & { value: string }) {
  const isChanged = typeof original === "string" && original !== value;
  const isLink = isLinkField(name);
  const longest = typeof original === "string" ? original : value;
  // Yazarken kutunun türü değişmesin diye karar ilk metne göre verilir.
  const [isWide] = useState(() => isLong(value) || isLong(longest) || name === "body" || name === "text");

  return (
    <label className={styles.words} data-changed={isChanged}>
      <span>
        {fieldName(name)}
        {isChanged ? (
          <>
            <em>{texts.changed}</em>
            <button type="button" onClick={() => onChange(original)}>
              {texts.revert}
            </button>
          </>
        ) : null}
      </span>
      {name === "updatedAt" ? (
        <input type="date" value={value} onChange={(event) => onChange(event.target.value)} />
      ) : isWide && !isLink ? (
        <textarea rows={2} value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input value={value} onChange={(event) => onChange(event.target.value)} spellCheck={!isLink} />
      )}
    </label>
  );
}

const Choice = ({ name, value, onChange }: EditorProps & { value: boolean }) => (
  <label className={styles.choice}>
    <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
    {fieldName(name)}
  </label>
);

const mediaPath = "/api/media/";

/** Yalnız adresi yazılı görsel; kitaplıktan seçilenin adresi değişir, ölçüsü sayfanındır. */
const PathImage = ({ value, onChange, ...props }: EditorProps & { value: string }) => (
  <ImageField {...props} path={value} onChange={({ id }) => onChange(mediaPath + id)} />
);

type BoxProps = { title?: string; note?: string; isOpen: boolean; tools?: ReactNode; children: ReactNode };

/** İçeriği yalnız açıkken çizilir; uzun rehberlerde binlerce alan birden kurulmaz. */
function Box({ title, note, isOpen, tools, children }: BoxProps) {
  const [isExpanded, setExpanded] = useState(isOpen);
  const isShown = isExpanded || isOpen;
  return (
    <section className={styles.box}>
      <header>
        <button type="button" aria-expanded={isShown} onClick={() => setExpanded(!isShown)}>
          <strong>{title ?? note}</strong>
          {title && note ? <small>{note}</small> : null}
        </button>
        {tools}
      </header>
      {isShown ? <div>{children}</div> : null}
    </section>
  );
}

type ObjectValue = { readonly [key: string]: TextValue };

function Fields({ value, original, sample, onChange, ...props }: Omit<EditorProps, "value"> & { value: ObjectValue }) {
  return (
    <div className={styles.fields}>
      {Object.entries(value).map(([key, part]) => {
        if (isDesignField(key, part)) return null;
        const field = (
          <ValueEditor
            key={key}
            {...props}
            name={key}
            value={part}
            original={isObject(original) ? original[key] : undefined}
            sample={isObject(sample) ? sample[key] : undefined}
            onChange={(next) => onChange({ ...value, [key]: next })}
          />
        );
        if (!isObject(part) || isLibraryImage(part)) return field;
        if (props.query && findWords(part, props.query) === null) return null;
        return (
          <Box key={key} title={sectionName(key)} note={titleOf(part)} isOpen={Boolean(props.query)}>
            {field}
          </Box>
        );
      })}
    </div>
  );
}

function sampleName(sample: TextValue) {
  if (!isObject(sample) || typeof sample.type !== "string") return texts.add;
  const side = typeof sample.imageSide === "string" ? ` (${imageSides[sample.imageSide]})` : "";
  return (sectionNames[sample.type] ?? texts.add) + side;
}

function Items({ name, value, original, sample, query, onChange, images }: EditorProps & { value: readonly TextValue[] }) {
  const { samples, canAdd, canRemove } = rulesOf(sample, value);
  const [kind, setKind] = useState(0);
  // Açık kutular öğeyle birlikte taşınsın diye her öğenin kendi sırası vardır.
  const [keys, setKeys] = useState(() => value.map((_, index) => index));
  if (keys.length !== value.length) setKeys(value.map((_, index) => index));

  const change = (next: readonly TextValue[], nextKeys: number[]) => {
    setKeys(nextKeys);
    onChange(next);
  };
  const add = () => change([...value, blankOf(samples[kind] ?? samples[0])], [...keys, Math.max(-1, ...keys) + 1]);
  const remove = (index: number) =>
    change(
      value.filter((_, position) => position !== index),
      keys.filter((_, position) => position !== index),
    );
  const move = (from: number, to: number) => change(moveItem(value, from, to), moveItem(keys, from, to) as number[]);

  const toolsOf = (index: number) => (
    <span className={styles.tools}>
      <button
        type="button"
        title={texts.up}
        aria-label={texts.up}
        disabled={index === 0}
        onClick={() => move(index, index - 1)}
      >
        ↑
      </button>
      <button
        type="button"
        title={texts.down}
        aria-label={texts.down}
        disabled={index === value.length - 1}
        onClick={() => move(index, index + 1)}
      >
        ↓
      </button>
      {canRemove ? (
        <button type="button" title={texts.remove} aria-label={texts.remove} onClick={() => remove(index)}>
          ×
        </button>
      ) : null}
    </span>
  );

  return (
    <fieldset className={styles.items}>
      <legend>{fieldName(name)}</legend>
      {value.map((item, index) => {
        if (query && findWords(item, query) === null) return null;
        const editorOf = (label: string) => (
          <ValueEditor
            name={label}
            value={item}
            original={isList(original) ? original[index] : undefined}
            sample={
              isObject(item) ? (samples.find((one) => sampleName(one) === sampleName(item)) ?? samples[0]) : samples[0]
            }
            images={images}
            query={query}
            onChange={(next) => onChange(replaceAt(value, index, next))}
          />
        );
        return typeof item === "string" ? (
          <div key={keys[index]} className={styles.line}>
            {editorOf(name)}
            {toolsOf(index)}
          </div>
        ) : (
          <Box
            key={keys[index]}
            title={isObject(item) && typeof item.type === "string" ? `${index + 1}. ${sectionNames[item.type]}` : texts.item(index)}
            note={titleOf(item)}
            isOpen={Boolean(query)}
            tools={toolsOf(index)}
          >
            {editorOf(name)}
          </Box>
        );
      })}
      {canAdd && !query ? (
        <div className={styles.add}>
          {samples.length > 1 ? (
            <select aria-label={texts.addKind} value={kind} onChange={(event) => setKind(Number(event.target.value))}>
              {samples.map((one, index) => (
                <option key={index} value={index}>
                  {sampleName(one)}
                </option>
              ))}
            </select>
          ) : null}
          <button type="button" onClick={add}>
            + {texts.add}
          </button>
        </div>
      ) : null}
    </fieldset>
  );
}
