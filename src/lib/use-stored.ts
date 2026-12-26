"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { z } from "zod";

const changed = "ilkoku:stored";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(changed, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(changed, onChange);
  };
}

// Gizli pencerede ya da depolama kapalıyken site çalışmayı sürdürür, yalnız tercih hatırlanmaz.
function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Bu tarayıcıda saklanan bir tercih. Bozuk ya da tanınmayan kayıt varsayılan değere döner. */
export function useStored<Value>(key: string, schema: z.ZodType<Value>, fallback: Value) {
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);

  const value = useMemo(() => {
    try {
      return raw === null ? fallback : schema.parse(JSON.parse(raw));
    } catch {
      return fallback;
    }
  }, [raw, schema, fallback]);

  const store = useCallback(
    (next: Value) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
        window.dispatchEvent(new Event(changed));
      } catch {
        // Depolama kapalı; tercih bu ziyaretle sınırlı kalır.
      }
    },
    [key],
  );

  return [value, store] as const;
}
