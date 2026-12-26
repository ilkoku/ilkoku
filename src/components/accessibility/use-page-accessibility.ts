"use client";

import { useLayoutEffect } from "react";

import type { AccessibilityPreferences } from "@/lib/accessibility/preferences";

import "./accessibility.css";
import { readableFont } from "./fonts";

/** Ayarları kök öğeye işler; sayfadan çıkınca geri alır. */
export function usePageAccessibility(preferences: AccessibilityPreferences) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const { largeText, readableFont: isReadable, bigButtons, stillness } = preferences;
    const marks = { largeText, readableFont: isReadable, bigButtons, stillness };
    for (const [name, isOn] of Object.entries(marks)) root.dataset[name] = String(isOn);
    root.classList.add(readableFont);
    return () => {
      for (const name of Object.keys(marks)) delete root.dataset[name];
      root.classList.remove(readableFont);
    };
  }, [preferences]);
}
