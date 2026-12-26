"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { messages } from "@/content/account";
import { writingDesk } from "@/content/writer";
import type { Outcome, SavedText } from "@/lib/writer/types";

/** `stale`: metin bu ekran açıldıktan sonra başka bir sekmede ya da cihazda değişti. */
export type SaveStatus = "saved" | "unsaved" | "saving" | "failed" | "stale";

const delay = 15_000;

/**
 * Yazılanı saklar: ilk değişiklikten 15 saniye sonra kendiliğinden, istenince ve ekrandan çıkarken
 * hemen. Başarısız kayıt aynı aralıkla ve bağlantı gelince yinelenir. `send` o anki metni gönderir;
 * kayıt sürerken yazılanlar sonraki kayda kalır.
 */
export function useAutosave(send: (overwrite: boolean) => Promise<Outcome<SavedText>>, initialSavedAt: string) {
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [savedAt, setSavedAt] = useState(initialSavedAt);
  const [error, setError] = useState("");
  const edits = useRef(0);
  const savedEdits = useRef(0);
  const running = useRef<Promise<boolean> | null>(null);

  const markEdited = useCallback(() => {
    edits.current += 1;
    setStatus((current) => (current === "saving" || current === "stale" ? current : "unsaved"));
  }, []);

  /** Bekleyen her şeyi kaydeder; `false` dönerse metin hâlâ yalnız ekrandadır. */
  const save = useCallback(
    async (overwrite = false): Promise<boolean> => {
      // Süren kaydın bitmesi beklenir; o sırada yazılanlar için bir kez daha kaydedilir.
      if (running.current) await running.current;
      if (edits.current === savedEdits.current) return true;

      const attempt = async () => {
        const version = edits.current;
        setStatus("saving");
        const result = await send(overwrite).catch(() => ({
          ok: false as const,
          message: navigator.onLine ? messages.failed : writingDesk.offline,
        }));
        if (!result.ok || result.value.isStale) {
          setError(result.ok ? "" : result.message);
          setStatus(result.ok ? "stale" : "failed");
          return false;
        }
        savedEdits.current = version;
        setError("");
        setSavedAt(result.value.at);
        setStatus(version === edits.current ? "saved" : "unsaved");
        return true;
      };
      running.current = attempt();
      const isSaved = await running.current;
      running.current = null;
      return isSaved;
    },
    [send],
  );

  /** Ekrandaki değişikliklerden vazgeçer. */
  const discard = useCallback(() => {
    savedEdits.current = edits.current;
    setError("");
    setStatus("saved");
  }, []);

  useEffect(() => {
    if (status !== "unsaved" && status !== "failed") return;
    const saveNow = () => void save();
    const timer = setTimeout(saveNow, delay);
    window.addEventListener("online", saveNow);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("online", saveNow);
    };
  }, [status, save]);

  useEffect(() => {
    if (status === "saved") return;
    const onLeave = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [status]);

  // Tarayıcının geri düğmesi sormadan çıkarır; kalan metin çıkarken gönderilir.
  useEffect(() => () => void save(), [save]);

  return { status, savedAt, error, markEdited, save, discard };
}
