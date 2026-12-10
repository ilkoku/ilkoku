/**
 * Reader-only display preferences for published books. They change how the
 * text is typeset on the reader's own screen; the author's signed publication
 * snapshot, page ends and offsets are never rewritten.
 */
export const READER_PREFERENCES_STORAGE_KEY = "ilkoku:reader-preferences:v1";

export const readerTypefaces = ["book", "author"] as const;
export const readerThemes = ["light", "sepia", "dark"] as const;
/** Body sizes in CSS px on the reader page (11, 12, 13, 14 and 15 pt). */
export const READER_FONT_SIZES = [14.67, 16, 17.33, 18.67, 20] as const;

export type ReaderTypeface = (typeof readerTypefaces)[number];
export type ReaderTheme = (typeof readerThemes)[number];

export type ReaderPreferences = {
  fontSizeStep: number;
  theme: ReaderTheme;
  typeface: ReaderTypeface;
};

export const DEFAULT_READER_PREFERENCES: ReaderPreferences = {
  fontSizeStep: 1,
  theme: "light",
  typeface: "book",
};

/** The author's own page, as the writer sees it: 11 pt, Word-like 1.15. */
export const AUTHOR_PAGE_PREFERENCES: ReaderPreferences = {
  fontSizeStep: 0,
  theme: "light",
  typeface: "author",
};

export const READER_BOOK_FONT_FAMILY =
  '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Times New Roman", serif';

export function readerFontSizePx(preferences: ReaderPreferences) {
  const step = Math.max(0, Math.min(READER_FONT_SIZES.length - 1, preferences.fontSizeStep));
  return READER_FONT_SIZES[step];
}

/** Books breathe at about 1.45; the author's page keeps Word's 1.15. */
export function readerLineHeightRatio(preferences: ReaderPreferences) {
  return preferences.typeface === "book" ? 1.45 : 1.15;
}

export function parseReaderPreferences(raw: string | null): ReaderPreferences {
  if (!raw) return DEFAULT_READER_PREFERENCES;
  try {
    const value = JSON.parse(raw) as Partial<ReaderPreferences>;
    return {
      fontSizeStep:
        Number.isInteger(value.fontSizeStep) &&
        (value.fontSizeStep as number) >= 0 &&
        (value.fontSizeStep as number) < READER_FONT_SIZES.length
          ? (value.fontSizeStep as number)
          : DEFAULT_READER_PREFERENCES.fontSizeStep,
      theme: readerThemes.includes(value.theme as ReaderTheme)
        ? (value.theme as ReaderTheme)
        : DEFAULT_READER_PREFERENCES.theme,
      typeface: readerTypefaces.includes(value.typeface as ReaderTypeface)
        ? (value.typeface as ReaderTypeface)
        : DEFAULT_READER_PREFERENCES.typeface,
    };
  } catch {
    return DEFAULT_READER_PREFERENCES;
  }
}
