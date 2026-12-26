"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useStored } from "@/lib/use-stored";
import { defaultDeskSettings, type DeskSettings } from "@/lib/writer/desk-settings";
import { defaultPreferences, preferencesKey, preferencesSchema } from "@/lib/writer/editor/preferences";
import { saveDeskSettingsAction } from "@/server/writer/desk-actions";

const pauseBeforeSaving = 700;

/**
 * Yazı ekranının ayarları. Değişiklik hemen görünür, kısa bir aradan sonra hesaba kaydedilir.
 * Hesabında kaydı olmayan yazarın bu tarayıcıda seçtiği kâğıt düzeni başlangıç olur.
 */
export function useDeskSettings(saved: DeskSettings | null) {
  const [paper] = useStored(preferencesKey, preferencesSchema, defaultPreferences);
  const [changed, setChanged] = useState(saved);
  const settings = changed ?? { ...defaultDeskSettings, paper };

  const waiting = useRef<DeskSettings | null>(null);
  const timer = useRef(0);
  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    const next = waiting.current;
    waiting.current = null;
    // Kaydedilemezse ayar bu ziyarette geçerli kalır, yazmayı bölmez.
    if (next) void saveDeskSettingsAction(next).catch(() => undefined);
  }, []);
  useEffect(() => {
    document.addEventListener("visibilitychange", flush);
    return () => {
      document.removeEventListener("visibilitychange", flush);
      flush();
    };
  }, [flush]);

  const change = (part: Partial<DeskSettings>) => {
    const next = { ...settings, ...part };
    setChanged(next);
    waiting.current = next;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, pauseBeforeSaving);
  };
  return [settings, change] as const;
}
