"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const typingBeforeQuiet = 1200;
const pauseBetweenKeys = 4000;

/**
 * Yazarken araçlar geri çekilir: kesintisiz yazmaya başlayınca `isQuiet` olur; fare kıpırdayınca,
 * ekrana dokununca ya da klavyeyle bir araca geçince biter.
 */
export function useQuiet() {
  const [isQuiet, setIsQuiet] = useState(false);
  const startedAt = useRef(0);
  const lastAt = useRef(0);

  const onType = useCallback(() => {
    const now = performance.now();
    if (now - lastAt.current > pauseBetweenKeys) startedAt.current = now;
    lastAt.current = now;
    if (now - startedAt.current > typingBeforeQuiet) setIsQuiet(true);
  }, []);
  const awaken = useCallback(() => {
    startedAt.current = performance.now();
    setIsQuiet(false);
  }, []);

  // Sekme tuşuyla gezinen yazar da araçları görür; yazı alanında aynı tuş satır başını içeri alır.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" || (event.key === "Tab" && !event.defaultPrevented)) awaken();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [awaken]);

  return { isQuiet, onType, awaken };
}
