"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

/** Çubukların çekilmesi için ekranın hareketsiz kaldığı süre. */
const restTime = 3000;
/** Masaya çarpan ya da titreyen fare çubukları geri getirmesin. */
const smallestMove = 4;

/** Açık menü, üstünde duran fare ya da klavye odağı çubuğu yerinde tutar. */
const inUse = "[data-bar] details[open], [data-bar]:hover, [data-bar] :focus-visible";

type QuietBars = {
  room: RefObject<HTMLElement | null>;
  /** Kitabın durduğu yer; okur aşağıdaki yorumlara inince çubuklar kalır. */
  stage: RefObject<HTMLElement | null>;
  /** Araçlar açıkken çubuklar çekilmez. */
  isHeld: boolean;
};

/** Okurken çubukları çeker; fare oynayınca ya da klavyeyle gelince geri getirir. */
export function useQuietBars({ room, stage, isHeld }: QuietBars) {
  const [isResting, setIsResting] = useState(false);

  useEffect(() => {
    if (isHeld) return;
    let timer = 0;
    const isReading = () => (stage.current?.getBoundingClientRect().bottom ?? 0) > window.innerHeight / 2;
    const rest = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!isReading() || room.current?.querySelector(inUse)) rest();
        else setIsResting(true);
      }, restTime);
    };
    // Çubuk nasıl gelmiş olursa olsun süre baştan sayılır: isResting değişince bu etki yeniden kurulur.
    const wake = () => (isResting ? setIsResting(false) : rest());
    const onPointerMove = ({ pointerType, movementX, movementY }: PointerEvent) => {
      if (pointerType === "mouse" && Math.abs(movementX) + Math.abs(movementY) >= smallestMove) wake();
    };
    const onFocus = ({ target }: FocusEvent) => {
      if (target instanceof Element && target.closest("[data-bar]") && target.matches(":focus-visible")) wake();
    };
    const onScroll = () => {
      if (!isReading()) wake();
    };

    if (!isResting) rest();
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("focusin", onFocus);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("scroll", onScroll);
    };
  }, [room, stage, isHeld, isResting]);

  return {
    isQuiet: isResting && !isHeld,
    hush: useCallback(() => setIsResting(true), []),
    toggle: useCallback(() => setIsResting((current) => !current), []),
  };
}
