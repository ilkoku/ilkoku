import { DOMSerializer, type Node } from "prosemirror-model";

import type { Layout } from "@/lib/reading/layout";

import { schema, textOf } from "./document";
import { fonts, widths, type Preferences } from "./preferences";

/*
 * Sayfalara bölme tarayıcının kendi dizgisiyle yapılır. Metnin başına her sayfa için iki görünmez
 * kutu konur: biri sayfanın yazı alanı boyunca hiç yer kaplamaz, öteki sayfa arasını tam genişlikte
 * kapatır. Satırlar kapalı yere sığmadığı için kendiliğinden sonraki sayfaya geçer.
 */
const ratio = 210 / 148;
const margin = 65;
const narrowMargin = 18;
const heading = 96.34;
const fontSize = 14.67;

/** Kâğıtların arasındaki boşluk. */
export const sheetGap = 28;

export type Geometry = Pick<Layout, "page" | "typography">;

export function geometryOf({ width: size, font, lineHeight }: Preferences): Geometry {
  const { width } = widths[size];
  const height = width * ratio;
  const box = { left: margin, top: margin, width: width - margin * 2, height: height - margin * 2 };
  return {
    page: {
      width,
      height,
      firstBody: { ...box, top: margin + heading, height: box.height - heading },
      continuationBody: box,
    },
    typography: { font, fontSize, lineHeight: fontSize * lineHeight, letterSpacing: fontSize * 0.012 },
  };
}

export const textStyle = ({ typography }: Geometry) => ({
  fontFamily: fonts[typography.font].family,
  fontSize: `${typography.fontSize}px`,
  lineHeight: `${typography.lineHeight}px`,
  letterSpacing: `${typography.letterSpacing}px`,
});

/** "Okunaklı yazı" ayarı: harfler, araları ve satırlar açılır. Yalnız ekrandadır, sayfa ölçülürken kullanılmaz. */
export const readableStyle = ({ typography: { fontSize, lineHeight } }: Geometry) => ({
  fontFamily: "var(--font-readable), Arial, sans-serif",
  letterSpacing: `${fontSize * 0.05}px`,
  wordSpacing: `${fontSize * 0.16}px`,
  lineHeight: `${Math.max(lineHeight, fontSize * 1.8)}px`,
});

/** Dar ekranda kâğıdın iki kenarından gizlenen boşluk: sayfa sonları değişmeden yazı büyük kalır. */
export const cropOf = ({ page }: Geometry, available: number) =>
  Math.min(margin - narrowMargin, Math.max(0, (page.width - available) / 2));

/** İlk sayfanın yazı alanından ölçülen yüksekliğin düştüğü sayfa; 0 ilk sayfadır. */
export const pageAt = (y: number, { page }: Geometry) =>
  Math.max(0, Math.floor((y + page.firstBody.top + sheetGap / 2) / (page.height + sheetGap)));

/** Verilen sayfa sayısının, ilk yazı alanından son kâğıdın yazı alanının sonuna uzunluğu. */
export const lengthOf = (pageCount: number, { page }: Geometry) =>
  page.firstBody.height + (pageCount - 1) * (page.height + sheetGap);

function float(width: string, height: number) {
  const box = document.createElement("div");
  box.style.cssText = `float: left; clear: both; width: ${width}; height: ${height}px`;
  return box;
}

/** Sayfa kutularını kurar; `holder` yazı alanının ilk öğesidir. */
export function fillPages(holder: HTMLElement, pageCount: number, { page }: Geometry) {
  holder.replaceChildren(
    ...Array.from({ length: pageCount }, (_, index) => [
      float("0", (index === 0 ? page.firstBody : page.continuationBody).height),
      float("100%", margin * 2 + sheetGap),
    ]).flat(),
  );
}

/** Metin kaç sayfa tutuyor? Kutular yetmezse eklenip yeniden ölçülür. */
export function layOutPages(text: HTMLElement, holder: HTMLElement, geometry: Geometry, scale: number): number {
  for (;;) {
    const bottom = text.lastElementChild?.getBoundingClientRect().bottom ?? 0;
    // Son satırın alt kenarı sayfa sınırına değebilir; satırın içinden ölçülür.
    const count = pageAt((bottom - text.getBoundingClientRect().top) / scale - 2, geometry) + 1;
    if (holder.childElementCount >= count * 2) return count;
    fillPages(holder, count + 1, geometry);
  }
}

/** Sayfası değişen ilk harf: `start` ile `end` arasında ikiye bölerek arar. */
function firstOnPage(start: number, end: number, page: number, pageOf: (offset: number) => number) {
  let low = start;
  let high = end;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (pageOf(middle) >= page) high = middle;
    else low = middle + 1;
  }
  return low;
}

/** Paragrafın harflerine ekranda yer bulur; metin biçim yüzünden birkaç parçaya bölünmüş olabilir. */
function letterTops(paragraph: Element) {
  const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
  const parts: { text: Text; start: number }[] = [];
  let length = 0;
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    parts.push({ text, start: length });
    length += text.length;
  }
  const range = document.createRange();
  return (offset: number) => {
    const part = parts.findLast(({ start }) => start <= offset);
    if (!part) return paragraph.getBoundingClientRect().top;
    range.setStart(part.text, offset - part.start);
    range.setEnd(part.text, offset - part.start + 1);
    const { top, height } = range.getBoundingClientRect();
    return top + height / 2;
  };
}

/** Kitabın bir parçasını ekran dışında dizer ve sayfalarının bittiği harfleri bulur. */
export function measureLayout(document_: Node, geometry: Geometry, className: string): Layout {
  const content = textOf(document_);
  const text = document.createElement("div");
  text.className = className;
  Object.assign(text.style, textStyle(geometry), {
    position: "absolute",
    top: "0",
    left: "-9999px",
    width: `${geometry.page.firstBody.width}px`,
  });
  const holder = document.createElement("div");
  text.append(holder, DOMSerializer.fromSchema(schema).serializeFragment(document_.content));
  for (const paragraph of text.querySelectorAll("p:empty")) paragraph.append(document.createElement("br"));
  document.body.append(text);

  try {
    layOutPages(text, holder, geometry, 1);
    const origin = text.getBoundingClientRect().top;
    const ends: number[] = [];
    let start = 0;
    let page = 0;
    for (const paragraph of text.querySelectorAll("p")) {
      const length = paragraph.textContent.length;
      const topOf = letterTops(paragraph);
      const pageOf = (offset: number) => pageAt(topOf(offset) - origin, geometry);
      const lastPage = pageOf(Math.max(0, length - 1));
      for (; page < lastPage; page += 1) ends.push(start + firstOnPage(0, length, page + 1, pageOf));
      start += length + 1;
    }
    ends.push(content.length);

    // Yalnız boş satır tutan sayfa kitapta yer almaz; okuma ekranı da boş sayfa açmaz.
    const pageEnds = ends.filter((end, index) => content.slice(ends[index - 1] ?? 0, end).trim() !== "");
    pageEnds.splice(Math.max(0, pageEnds.length - 1), 1, content.length);
    return { version: 1, contentLength: content.length, pageEnds, ...geometry };
  } finally {
    text.remove();
  }
}
