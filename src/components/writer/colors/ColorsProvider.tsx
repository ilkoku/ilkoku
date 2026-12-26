"use client";

import { createContext, use, useMemo, useState, type CSSProperties, type ReactNode } from "react";

import { useStored } from "@/lib/use-stored";
import { colorsStorageKey, defaultTheme, themeSchema, toStyle, type Look, type Theme } from "@/lib/writer/colors";

type WorkspaceColors = {
  saved: Theme;
  save: (theme: Theme) => void;
  /** Kaydedilmeden ekranda denenen görünüm. */
  draft: Theme | null;
  setDraft: (theme: Theme | null) => void;
};

const ColorsContext = createContext<WorkspaceColors | null>(null);

/** Yazarın bu tarayıcıda seçtiği renkler. Sayfa Renkleri'ndeki denemeler çerçeveye anında yansır. */
export function ColorsProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [saved, save] = useStored<Theme>(colorsStorageKey(userId), themeSchema, defaultTheme);
  const [draft, setDraft] = useState<Theme | null>(null);
  const colors = useMemo(() => ({ saved, save, draft, setDraft }), [saved, save, draft]);
  return <ColorsContext value={colors}>{children}</ColorsContext>;
}

export function useColors() {
  const colors = use(ColorsContext);
  if (!colors) throw new Error("Renkler yalnız yazar alanında kullanılır.");
  return colors;
}

/** Çerçevenin görünümü. Renk seçimi yalnız yazarda vardır; öteki rollerin alanı açık görünümdedir. */
export function useLook(): { look: Look; style?: CSSProperties } {
  const colors = use(ColorsContext);
  const theme = colors && (colors.draft ?? colors.saved);
  return theme ? { look: theme.look, style: toStyle(theme) } : { look: "day" };
}
