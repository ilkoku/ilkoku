"use client";

import { useState, type ComponentProps } from "react";

import { useFieldError } from "@/components/ui/form-result";

import styles from "./form.module.css";

export function Field({ label, hint, ...input }: { label: string; hint?: string } & ComponentProps<"input">) {
  const { input: state, error } = useFieldError(input.name);

  return (
    <label className={styles.field}>
      <span>{label}</span>
      <input {...input} {...state} />
      {error}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

export function TextArea({ label, hint, ...textarea }: { label: string; hint?: string } & ComponentProps<"textarea">) {
  const { input: state, error } = useFieldError(textarea.name);

  return (
    <label className={styles.field}>
      <span>{label}</span>
      <textarea {...textarea} {...state} />
      {error}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}

export const EmailField = ({ defaultValue }: { defaultValue?: string }) => (
  <Field
    label="E-posta"
    name="email"
    type="email"
    autoComplete="email"
    placeholder="ornek@ilkoku.com"
    defaultValue={defaultValue}
    required
  />
);

type PasswordFieldProps = {
  label?: string;
  name?: string;
  placeholder: string;
  autoComplete?: "current-password" | "new-password";
};

/** Şifre alanı; yazılan, istenirse göz önüne getirilir. */
export function PasswordField({
  label = "Şifre",
  name = "password",
  autoComplete = "new-password",
  placeholder,
}: PasswordFieldProps) {
  const [isShown, setIsShown] = useState(false);

  return (
    <div className={styles.password}>
      <Field
        label={label}
        name={name}
        type={isShown ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        minLength={8}
        required
      />
      <button type="button" aria-pressed={isShown} aria-label={`${label}: yazdığımı göster`} onClick={() => setIsShown(!isShown)}>
        {isShown ? "Gizle" : "Göster"}
      </button>
    </div>
  );
}
