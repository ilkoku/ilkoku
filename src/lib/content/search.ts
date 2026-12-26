import { containsText } from "@/lib/search-text";

import { isDesignField, isList, isObject, type TextValue } from "./text";

/** Aranan sözün geçtiği ilk yazı. */
export function findWords(value: TextValue | undefined, query: string): string | null {
  if (typeof value === "string") return containsText(query, value) ? value : null;
  const parts = isList(value)
    ? value
    : isObject(value)
      ? Object.entries(value).flatMap(([key, part]) => (isDesignField(key, part) ? [] : [part]))
      : [];
  for (const part of parts) {
    const found = findWords(part, query);
    if (found !== null) return found;
  }
  return null;
}
