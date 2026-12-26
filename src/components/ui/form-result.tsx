"use client";

import { createContext, use, useEffect, useRef, type RefObject } from "react";

import type { FormState } from "@/server/account/actions";

const FormResult = createContext<FormState>(null);

/** Formun son sonucunu alanlarına iletir; hatalı alan iletisini kendi altında gösterir. */
export const FormResultProvider = FormResult.Provider;

/** Alanın hatası ve ekran okuyucunun iletiyi alanla birlikte okumasını sağlayan özellikler. */
export function useFieldError(name: string | undefined) {
  const state = use(FormResult);
  const isWrong = name !== undefined && state?.status === "error" && state.field === name;
  const id = `${name}-hatasi`;

  return {
    input: isWrong ? { "aria-invalid": true, "aria-describedby": id } : {},
    error: isWrong ? (
      <small id={id} role="alert" data-status="error">
        {state.message}
      </small>
    ) : null,
  };
}

/** Sonuç gelince hatalı alana gider; hata bir alana ait değilse ya da iş bittiyse sonuç satırını görünür yere getirir. */
export function useShownResult(form: RefObject<HTMLFormElement | null>, state: FormState) {
  const notice = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!state) return;
    const field = state.status === "error" && state.field ? form.current?.elements.namedItem(state.field) : null;
    if (field instanceof HTMLElement) field.focus();
    else notice.current?.scrollIntoView({ block: "nearest" });
  }, [form, state]);

  return notice;
}
