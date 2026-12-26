"use client";

import { useCallback, useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
}

const read = () => (document.fullscreenEnabled ? document.fullscreenElement !== null : null);

/** Tam ekran açık mı; tarayıcı izin vermiyorsa (iPhone gibi) `null`. */
export function useFullScreen() {
  const isFull = useSyncExternalStore(subscribe, read, () => null);
  const toggle = useCallback(() => {
    // Tarayıcı reddederse ekran olduğu gibi kalır.
    void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(
      () => undefined,
    );
  }, []);
  return { isFull, toggle };
}
