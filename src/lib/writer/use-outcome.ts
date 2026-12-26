"use client";

import { useState, useTransition } from "react";

import { messages } from "@/content/account";

import type { Outcome } from "./types";

/** Düğme işlemi: sürerken `isPending`, başarısız olunca `error` dolar. */
export function useOutcome() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const run = <Value,>(action: () => Promise<Outcome<Value>>, onDone?: (value: Value) => void) =>
    startTransition(async () => {
      setError("");
      try {
        const result = await action();
        if (result.ok) onDone?.(result.value);
        else setError(result.message);
      } catch {
        // Bağlantı koptu ya da oturum bitti.
        setError(messages.failed);
      }
    });

  return { isPending, error, setError, run };
}
