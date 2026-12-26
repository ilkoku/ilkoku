import type { AuthorPage } from "./book";
import { fontSizes, type Preferences } from "./preferences";

/** A5 kâğıdın 96 dpi ölçüsü. */
const paper = { width: 559.37, height: 793.7 };
const bookBody = { left: 67, top: 84, width: 425, height: 627, heading: 94 };

const phoneWidth = 576;
const spreadWidth = 860;
/** Üst ve alt çubuğun kitaba bıraktığı yerden düşülen yükseklik; reader.module.css'teki çubuk boyu ve kenar payı. */
const barsHeight = 2 * 60;
const paperMargin = 26;

const fonts = {
  book: '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Times New Roman", serif',
  typewriter: '"Courier New", Courier, monospace',
  serif: 'Georgia, "Times New Roman", serif',
  sans: "Arial, Helvetica, sans-serif",
};

export type Screen = { width: number; height: number };

/** Ekrandaki bir sayfanın kesin ölçüleri; hepsi piksel. */
export type Sheet = {
  width: number;
  height: number;
  body: { left: number; top: number; width: number; height: number };
  /** Bölüm adının ilk sayfada kapladığı yükseklik. */
  heading: number;
  font: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  /** A5 kâğıda göre büyütme; başlık ve dipnot yazıları bununla ölçeklenir. */
  scale: number;
  /** Sayfa sonları yazarın yayınladığı yerlerde mi? */
  usesAuthorPages: boolean;
};

export const fitsSpread = (screen: Screen) => screen.width >= spreadWidth;

const typography = ({ fontSizeStep }: Preferences, scale: number) => ({
  font: fonts.book,
  fontSize: fontSizes[fontSizeStep] * scale,
  lineHeight: fontSizes[fontSizeStep] * 1.45 * scale,
  letterSpacing: 0,
});

/** Yazarın yayınladığı sayfayı oranını bozmadan verilen genişliğe büyütür ya da küçültür. */
function authorSheet(page: AuthorPage, width: number): Sheet {
  const ratio = width / page.width;
  const { left, top, width: bodyWidth, height } = page.next;
  return {
    width,
    height: page.height * ratio,
    body: { left: left * ratio, top: top * ratio, width: bodyWidth * ratio, height: height * ratio },
    heading: Math.max(0, page.first.top - top) * ratio,
    font: fonts[page.font],
    fontSize: page.fontSize * ratio,
    lineHeight: page.lineHeight * ratio,
    letterSpacing: page.letterSpacing * ratio,
    scale: width / paper.width,
    usesAuthorPages: true,
  };
}

/** Telefonda kâğıt küçültülmez; yazı okunur kalsın diye sayfa ekrana göre kurulur. */
function phoneSheet(screen: Screen, preferences: Preferences): Sheet {
  const height = Math.max(440, screen.height - barsHeight);
  const side = Math.min(42, screen.width * 0.11);
  return {
    width: screen.width,
    height,
    body: { left: side, top: 56, width: screen.width - side * 2, height: height - 56 - 60 },
    heading: 96,
    ...typography(preferences, 1),
    scale: 1,
    usesAuthorPages: false,
  };
}

export function layOutSheet(
  screen: Screen,
  preferences: Preferences,
  authorPage: AuthorPage | null,
  sheetCount: 1 | 2,
): Sheet {
  const byWidth = screen.width / (sheetCount * paper.width);
  const byHeight = (screen.height - barsHeight - paperMargin) / paper.height;
  const scale = Math.min(byWidth, Math.max(byHeight, sheetCount === 1 ? 0.92 : 0.85), 1.8);

  if (preferences.typeface === "author" && authorPage) return authorSheet(authorPage, paper.width * scale);
  if (screen.width < phoneWidth) return phoneSheet(screen, preferences);

  return {
    width: paper.width * scale,
    height: paper.height * scale,
    body: {
      left: bookBody.left * scale,
      top: bookBody.top * scale,
      width: bookBody.width * scale,
      height: bookBody.height * scale,
    },
    heading: bookBody.heading * scale,
    ...typography(preferences, scale),
    scale,
    usesAuthorPages: false,
  };
}
