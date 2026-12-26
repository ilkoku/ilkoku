"use client";

import { useEffect, useRef, type FocusEvent, type MouseEvent, type ReactNode } from "react";

type DropdownProps = { className: string; label?: string; summary: ReactNode; children: ReactNode };

/** Açılır menü: dışarı tıklanınca, odak dışarı çıkınca, Escape'e basılınca ya da içindeki bir bağlantı seçilince kapanır. */
export function Dropdown({ className, label, summary, children }: DropdownProps) {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = () => menu.current?.removeAttribute("open");
    const onPointerDown = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !menu.current?.open) return;
      if (menu.current.contains(document.activeElement)) menu.current.querySelector("summary")?.focus();
      close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const onClick = (event: MouseEvent<HTMLDetailsElement>) => {
    if (event.target instanceof Element && event.target.closest("a")) menu.current?.removeAttribute("open");
  };

  // Yanıt beklerken kapanan bir düğme de odağı düşürür; o zaman gidilen yer yoktur ve menü açık kalır.
  const onBlur = ({ currentTarget, relatedTarget }: FocusEvent<HTMLDetailsElement>) => {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) currentTarget.removeAttribute("open");
  };

  return (
    <details ref={menu} className={className} onClick={onClick} onBlur={onBlur}>
      <summary aria-label={label}>{summary}</summary>
      {children}
    </details>
  );
}
