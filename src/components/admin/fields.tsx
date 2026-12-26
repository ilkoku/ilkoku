import type { ComponentProps } from "react";

import request from "./request.module.css";

type TextFieldProps = ComponentProps<"input"> & { label: string; hint?: string; isWide?: boolean };

export const TextField = ({ label, hint, isWide, ...input }: TextFieldProps) => (
  <label className={isWide ? request.wide : undefined}>
    {label}
    <input autoComplete="off" {...input} />
    {hint ? <small>{hint}</small> : null}
  </label>
);

type NoteFieldProps = ComponentProps<"textarea"> & { label: string; hint?: string };

export const NoteField = ({ label, hint, ...textarea }: NoteFieldProps) => (
  <label className={request.wide}>
    {label}
    <textarea name="note" rows={3} {...textarea} />
    {hint ? <small>{hint}</small> : null}
  </label>
);

type Option = { value: string; label: string };
type SelectFieldProps = ComponentProps<"select"> & { label: string; hint?: string; empty?: string; options: Option[] };

/** `empty` verilirse seçim yapılmadan önce görünür. */
export const SelectField = ({ label, hint, empty, options, ...select }: SelectFieldProps) => (
  <label>
    {label}
    <select {...(empty === undefined || select.multiple || "value" in select ? {} : { defaultValue: "" })} {...select}>
      {empty === undefined ? null : (
        <option value="" disabled={select.required}>
          {empty}
        </option>
      )}
      {options.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
    {hint ? <small>{hint}</small> : null}
  </label>
);

export const toOptions = (labels: Record<string, string>): Option[] =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

/** İşaretlenmeden form gönderilmez; sunucu da ayrıca denetler. */
export const Confirmation = ({ children }: { children: string }) => (
  <label className={request.confirm}>
    <input type="checkbox" name="confirmation" value="confirmed" required />
    {children}
  </label>
);

/** Yalnız http(s) adresleri bağlantı olur; adresi üye yazdığı için diğerleri düz metin kalır. */
export const Outside = ({ url }: { url: string }) =>
  /^https?:\/\//i.test(url) ? (
    <a href={url} target="_blank" rel="noopener noreferrer nofollow">
      {url}
    </a>
  ) : (
    url
  );
