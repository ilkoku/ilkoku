"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { upperOf } from "./keyboard";

type Shift = {
  /** Tek harf için basıldı ya da kilitlendi. */
  latch: "off" | "once" | "locked";
  /** Klavyede o anda basılı tutuluyor. */
  isHeld: boolean;
  /** Klavyenin kendi büyük harf kilidi. */
  hasCaps: boolean;
};

const next = { off: "once", once: "locked", locked: "off" } as const;

/**
 * Daktilonun büyük harf tuşları ve klavyedeki eşleri. Resimdeki tuşa basınca yalnız sıradaki harf
 * büyür, iki kez basınca kilitlenir. `isSticky` açıkken klavyedeki tuş da basılı tutulmadan aynı işi görür.
 */
export function useShift({ isSticky }: { isSticky: boolean }) {
  const [shift, setShift] = useState<Shift>({ latch: "off", isHeld: false, hasCaps: false });
  const latest = useRef(shift);
  useLayoutEffect(() => {
    latest.current = shift;
  });

  const advance = useCallback(() => setShift((now) => ({ ...now, latch: next[now.latch] })), []);
  const lock = useCallback(
    () => setShift((now) => ({ ...now, latch: now.latch === "locked" ? "off" : "locked" })),
    [],
  );

  useEffect(() => {
    let isAlone = false;
    const onKey = (event: KeyboardEvent) => {
      const isHeld = event.shiftKey;
      const hasCaps = event.getModifierState("CapsLock");
      setShift((now) => (now.isHeld === isHeld && now.hasCaps === hasCaps ? now : { ...now, isHeld, hasCaps }));
      if (event.type === "keydown") isAlone = event.key === "Shift" && !event.ctrlKey && !event.metaKey && !event.altKey;
      else if (event.key === "Shift" && isAlone && isSticky) advance();
    };
    const onBlur = () => setShift((now) => (now.isHeld ? { ...now, isHeld: false } : now));
    document.addEventListener("keydown", onKey);
    document.addEventListener("keyup", onKey);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", onBlur);
    };
  }, [advance, isSticky]);

  /** Klavyeden gelen harf; kilit yoksa olduğu gibi kalır. Tek harflik basış burada biter. */
  const applyTo = useCallback((text: string) => {
    const { latch } = latest.current;
    if (latch === "off") return text;
    if (latch === "once") setShift((now) => ({ ...now, latch: "off" }));
    return [...text].map(upperOf).join("");
  }, []);

  /** Resimdeki tuşun yazacağı karakter. */
  const letterOf = useCallback(
    (sign: string) => {
      const { isHeld, hasCaps } = latest.current;
      const letter = sign.toLocaleLowerCase("tr-TR");
      const isLetter = letter !== sign;
      return isHeld || (hasCaps && isLetter) ? upperOf(sign) : applyTo(letter);
    },
    [applyTo],
  );

  return { shift, advance, lock, applyTo, letterOf };
}
