"use client";

import type { PublicationBox } from "@/features/works/publication-layout";
import type {
  ChapterFormatting,
  ChapterParagraphFormat,
} from "@/features/works/rich-text-formatting";

export const READER_A5_FONT_SIZE = 14.67;
export const READER_A5_LINE_HEIGHT = READER_A5_FONT_SIZE * 1.15;

const MAX_READER_PAGES = 1000;
const BREAK_LOOKBACK = 180;

export type ReaderTextPage = { start: number; end: number };

/** Same indent step as the writer's live formatting layer (1.25rem). */
export const READER_PARAGRAPH_INDENT_PX = 20;
export const READER_LIST_HANG = "2.2em";

export type ReaderParagraphBlock = {
  start: number;
  end: number;
  format: ChapterParagraphFormat | null;
  marker: string;
};

export type ReaderParagraphBoxStyle = {
  fontStyle?: "italic";
  fontWeight?: number;
  marginInlineStart?: string;
  paddingInlineStart?: string;
  textAlign?: ChapterParagraphFormat["alignment"];
};

/**
 * Splits [rangeStart, rangeEnd) of the text into the author's lines (one per
 * "\n") with the paragraph format the writer gave each line. Offsets stay in
 * the source coordinates, so annotations and marks keep their positions.
 */
export function readerParagraphBlocks(
  text: string,
  rangeStart: number,
  rangeEnd: number,
  formatting: Pick<ChapterFormatting, "paragraphs"> | null | undefined,
): ReaderParagraphBlock[] {
  const blocks: ReaderParagraphBlock[] = [];
  const paragraphs = formatting?.paragraphs ?? [];
  let start = rangeStart;
  while (start <= rangeEnd) {
    // Like pre-wrap text, a range ending in a line break adds no empty line.
    if (start === rangeEnd && start > rangeStart) break;
    const newline = text.indexOf("\n", start);
    const end = newline < 0 || newline >= rangeEnd ? rangeEnd : newline;
    const format = paragraphs.find(
      (paragraph) => paragraph.start <= start && start <= paragraph.end,
    ) ?? null;
    const beginsParagraph = format?.start === start;
    const marker = !beginsParagraph || !format
      ? ""
      : format.list === "bullet"
        ? "•"
        : format.list === "number"
          ? `${paragraphs.filter((paragraph) =>
              paragraph.list === "number" && paragraph.start <= format.start,
            ).length}.`
          : "";
    blocks.push({ start, end, format, marker });
    if (end >= rangeEnd) break;
    start = end + 1;
  }
  return blocks;
}

/** Box styles that change line wrapping; shared by the page and the probe. */
export function readerParagraphBoxStyle(
  format: ChapterParagraphFormat | null,
): ReaderParagraphBoxStyle {
  if (!format) return {};
  return {
    fontStyle: format.style === "quote" ? "italic" : undefined,
    fontWeight: format.style === "heading" ? 800 : format.style === "subheading" ? 700 : undefined,
    marginInlineStart: format.indent > 0
      ? `${format.indent * READER_PARAGRAPH_INDENT_PX}px`
      : undefined,
    // The page clips anything outside its text box, so a list item keeps its
    // bullet or number inside a hanging indent rather than in the margin.
    paddingInlineStart: format.list !== "none" ? READER_LIST_HANG : undefined,
    textAlign: format.alignment === "left" ? undefined : format.alignment,
  };
}

/**
 * Display-only pagination for material the server has already authorized.
 * Never persist its page ends as the author's signed publication snapshot.
 * Do not run for redacted or otherwise unavailable book items.
 */
export function measureReaderA5PageEnds({
  content,
  firstBody,
  continuationBody,
  fontFamily,
  fontSize = READER_A5_FONT_SIZE,
  formatting = null,
  justify = false,
  letterSpacing,
  lineHeight = READER_A5_LINE_HEIGHT,
}: {
  content: string;
  firstBody: PublicationBox;
  continuationBody: PublicationBox;
  fontFamily: string;
  /** Reader-chosen body size in px; defaults to the author's 11 pt. */
  fontSize?: number;
  formatting?: Pick<ChapterFormatting, "paragraphs"> | null;
  /** Book typesetting: justified, hyphenated Turkish text. */
  justify?: boolean;
  letterSpacing: number;
  /** Line height in px; defaults to Word-like 1.15. */
  lineHeight?: number;
}): number[] | null {
  if (typeof document === "undefined" || !document.body) return null;
  if (!content) return [0];

  const probe = document.createElement("div");
  Object.assign(probe.style, {
    position: "fixed",
    left: "-99999px",
    top: "0px",
    boxSizing: "border-box",
    padding: "0",
    margin: "0",
    border: "0",
    overflow: "hidden",
    visibility: "hidden",
    pointerEvents: "none",
    whiteSpace: "pre-wrap",
    overflowWrap: "break-word",
    fontFamily,
    fontSize: `${fontSize}px`,
    lineHeight: `${lineHeight}px`,
    letterSpacing: `${letterSpacing}px`,
    fontWeight: "400",
    textAlign: justify ? "justify" : "",
    hyphens: justify ? "auto" : "",
  });
  if (justify) probe.lang = "tr";
  document.body.appendChild(probe);

  function fits(box: PublicationBox, value: string): boolean {
    probe.style.width = `${box.width}px`;
    // Reserve one line as slack for bold/italic fragments and browser rounding.
    const permittedHeight = Math.max(1, box.height - lineHeight);
    probe.style.height = `${permittedHeight}px`;
    probe.textContent = value;
    return probe.scrollHeight <= permittedHeight + 1;
  }

  // With paragraph formats, measure the same line blocks the page renders.
  function fitsRange(box: PublicationBox, start: number, end: number): boolean {
    if (!formatting?.paragraphs.length) return fits(box, content.slice(start, end));
    probe.style.width = `${box.width}px`;
    const permittedHeight = Math.max(1, box.height - lineHeight);
    probe.style.height = `${permittedHeight}px`;
    probe.textContent = "";
    for (const block of readerParagraphBlocks(content, start, end, formatting)) {
      const line = document.createElement("div");
      Object.assign(line.style, {
        display: "block",
        minHeight: `${lineHeight}px`,
        ...readerParagraphBoxStyle(block.format),
      });
      line.textContent = content.slice(block.start, block.end);
      probe.appendChild(line);
    }
    return probe.scrollHeight <= permittedHeight + 1;
  }

  function pageEnd(start: number, box: PublicationBox): number {
    const remaining = content.length - start;
    if (remaining <= 0) return start;

    // A bounded first probe keeps a 500k-character manuscript responsive.
    let limit = Math.min(remaining, 6000);
    while (limit < remaining && fitsRange(box, start, start + limit)) {
      limit = Math.min(remaining, limit * 2);
    }
    if (limit === remaining && fitsRange(box, start, content.length)) return content.length;

    let low = 1;
    let high = limit;
    let best = 1;
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      if (fitsRange(box, start, start + middle)) {
        best = middle;
        low = middle + 1;
      } else {
        high = middle - 1;
      }
    }

    const measured = start + best;
    if (measured >= content.length) return content.length;
    const tailStart = Math.max(start + 1, measured - BREAK_LOOKBACK);
    const tail = content.slice(tailStart, measured);
    const lastBreak = Math.max(tail.lastIndexOf("\n"), tail.lastIndexOf(" "));
    const natural = lastBreak >= 0 ? tailStart + lastBreak + 1 : measured;
    let end = natural > start && natural - start >= best * 0.72 ? natural : measured;
    // Never split a Unicode surrogate pair in the middle of a page.
    const previous = content.charCodeAt(end - 1);
    const next = content.charCodeAt(end);
    if (previous >= 0xd800 && previous <= 0xdbff && next >= 0xdc00 && next <= 0xdfff) {
      end = Math.min(content.length, end + 1);
    }
    return Math.min(content.length, Math.max(start + 1, end));
  }

  try {
    const ends: number[] = [];
    let start = 0;
    while (start < content.length && ends.length < MAX_READER_PAGES) {
      const box = ends.length === 0 ? firstBody : continuationBody;
      const end = pageEnd(start, box);
      if (end <= start) return null;
      ends.push(end);
      start = end;
    }
    // Failure is safe: the author-signed physical pages remain available.
    return start === content.length ? ends : null;
  } finally {
    probe.remove();
  }
}

export function readerTextPages(ends: readonly number[]): ReaderTextPage[] {
  let start = 0;
  return ends.map((end) => {
    const page = { start, end };
    start = end;
    return page;
  });
}

export function findReaderPageForOffset(pages: readonly ReaderTextPage[], offset: number): number {
  if (pages.length === 0) return 0;
  const location = Math.max(0, offset);
  const match = pages.findIndex((page, index) =>
    location >= page.start &&
    (location < page.end || (index === pages.length - 1 && location === page.end)),
  );
  return match >= 0 ? match : pages.length - 1;
}

export function sourceOffsetForPagePoint(
  sourcePages: readonly ReaderTextPage[],
  pageIndex: number,
  y: number,
): number {
  const page = sourcePages[Math.max(0, Math.min(sourcePages.length - 1, pageIndex))];
  if (!page) return 0;
  const position = Math.max(0, Math.min(1, y));
  return page.start + Math.round((page.end - page.start) * position);
}
