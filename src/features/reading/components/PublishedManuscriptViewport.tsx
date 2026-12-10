"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
  type SyntheticEvent,
} from "react";

import {
  splitPublishedPages,
  type PublicationFont,
  type PublicationLayoutSnapshot,
} from "@/features/works/publication-layout";
import {
  publishedBookItemHref,
  type PublishedBookItem,
} from "@/features/works/book-publication";
import type {
  ChapterFormatting,
  InlineMarkType,
} from "@/features/works/rich-text-formatting";
import type { PersonalBookAnnotationRecord } from "../personal-book-annotation-types";
import type { ReaderFacingPagePreview } from "../reader-book-outline";
import { parsePersonalPagePointAnchor } from "../personal-page-point-anchor";
import { READING_PAGE_PROGRESS_EVENT } from "../reading-display-mode";
import {
  findReaderPageForOffset,
  measureReaderA5PageEnds,
  readerParagraphBlocks,
  readerParagraphBoxStyle,
  readerTextPages,
  sourceOffsetForPagePoint,
} from "../reader-a5-reflow";
import {
  AUTHOR_PAGE_PREFERENCES,
  parseReaderPreferences,
  READER_BOOK_FONT_FAMILY,
  READER_FONT_SIZES,
  READER_PREFERENCES_STORAGE_KEY,
  readerFontSizePx,
  readerLineHeightRatio,
  type ReaderPreferences,
} from "../reader-preferences";
import { usePublishedBookTools } from "./PublishedBookToolsContinuity";
import styles from "./PublishedManuscriptViewport.module.css";

const fontFamilies: Record<PublicationFont, string> = {
  typewriter:
    '"Courier New", Courier, ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
  serif: 'Georgia, "Times New Roman", Times, serif',
  sans: 'var(--font-inter), Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
};

// Reader-only paper standard. No authored publication snapshot or pageEnds is rewritten.
const A5_PAGE_WIDTH_PX = 559.37;
const A5_PAGE_HEIGHT_PX = 793.7;
const READER_BODY_FONT_SIZE_PX = 14.67; // 11 pt at 96 CSS pixels/inch
const READER_BODY_LINE_HEIGHT_PX = READER_BODY_FONT_SIZE_PX * 1.15;

type PaperSize = { width: number; height: number };
const A5_PAPER: PaperSize = { width: A5_PAGE_WIDTH_PX, height: A5_PAGE_HEIGHT_PX };
// On phones one sheet is laid out at the screen's own size (scale 1), so the
// chosen type size is the size the reader actually sees.
const NARROW_PAPER_MIN_WIDTH = 280;
const NARROW_PAPER_MIN_HEIGHT = 460;
const NARROW_PAPER_CHROME_HEIGHT = 250;

function canonicalBodyBox(
  box: { left: number; top: number; width: number; height: number },
  publication: PublicationLayoutSnapshot,
  paper: PaperSize = A5_PAPER,
) {
  const widthScale = paper.width / publication.page.width;
  const heightScale = paper.height / publication.page.height;
  const top = box.top * heightScale;
  // Use all of the available A5 body down to the footer. Earlier large
  // manuscript pages may contain more text, but their immutable pageEnds
  // and paragraph offsets must not change when the Reader standardizes.
  const bodyBottomMargin = 42;
  return {
    left: box.left * widthScale,
    top,
    width: box.width * widthScale,
    height: Math.max(1, paper.height - top - bodyBottomMargin),
  };
}

const watermarkCopies = Array.from({ length: 12 }, (_, index) => index);
const BOOK_MODE_STORAGE_KEY = "ilkoku:published-book-display-mode:v1";
const LAST_POSITION_STORAGE_PREFIX = "ilkoku:reader-last-position:v1:";
type BookDisplayMode = "book" | "single";

type BookPage = {
  content: string;
  formatting: ChapterFormatting | null;
  globalNumber: number;
  publishedGlobalNumber: number;
  itemId: string;
  isContentsPage: boolean;
  isChapter: boolean;
  layout: PublicationLayoutSnapshot;
  localIndex: number;
  pageEnd: number;
  pageStart: number;
  previewText: string | null;
  subtitle: string | null;
  title: string;
};

type PageTextSegment = {
  annotations: PersonalBookAnnotationRecord[];
  end: number;
  fontSize: number | null;
  marks: InlineMarkType[];
  start: number;
  text: string;
};

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function buildPageSegments({
  annotations,
  content,
  formatting,
  pageEnd,
  pageStart,
}: {
  annotations: PersonalBookAnnotationRecord[];
  content: string;
  formatting?: ChapterFormatting | null;
  pageEnd: number;
  pageStart: number;
}) {
  const textAnnotations = annotations.filter(
    (annotation) =>
      typeof annotation.startOffset === "number" &&
      typeof annotation.endOffset === "number" &&
      annotation.startOffset < pageEnd &&
      annotation.endOffset > pageStart,
  );
  const boundaries = new Set<number>([pageStart, pageEnd]);

  for (const annotation of textAnnotations) {
    boundaries.add(Math.max(pageStart, annotation.startOffset as number));
    boundaries.add(Math.min(pageEnd, annotation.endOffset as number));
  }

  for (const mark of formatting?.marks ?? []) {
    if (mark.start >= pageEnd || mark.end <= pageStart) continue;
    boundaries.add(Math.max(pageStart, mark.start));
    boundaries.add(Math.min(pageEnd, mark.end));
  }

  for (const fontSize of formatting?.fontSizes ?? []) {
    if (fontSize.start >= pageEnd || fontSize.end <= pageStart) continue;
    boundaries.add(Math.max(pageStart, fontSize.start));
    boundaries.add(Math.min(pageEnd, fontSize.end));
  }

  const sorted = [...boundaries].sort((left, right) => left - right);
  const segments: PageTextSegment[] = [];

  for (let index = 0; index < sorted.length - 1; index += 1) {
    const start = sorted[index];
    const end = sorted[index + 1];
    if (end <= start) continue;

    const activeMarks = (formatting?.marks ?? [])
      .filter((mark) => mark.start <= start && mark.end >= end)
      .map((mark) => mark.type);
    const fontSize = [...(formatting?.fontSizes ?? [])]
      .reverse()
      .find((item) => item.start <= start && item.end >= end)?.size ?? null;

    segments.push({
      annotations: textAnnotations.filter(
        (annotation) =>
          (annotation.startOffset as number) < end &&
          (annotation.endOffset as number) > start,
      ),
      end,
      fontSize,
      marks: activeMarks,
      start,
      text: content.slice(start, end),
    });
  }

  return segments;
}

// Page text is laid out as one block per author line, so the DOM no longer
// holds the line breaks. Resolve a selection point to its source offset via
// the data-source-start of the text span it falls in (or the next one).
function sourceOffsetWithin(element: HTMLElement, node: Node, offset: number) {
  const spans = Array.from(
    element.querySelectorAll<HTMLElement>("[data-source-start]"),
  );
  const owner = (node.nodeType === Node.TEXT_NODE ? node.parentElement : node as Element)
    ?.closest<HTMLElement>("[data-source-start]");
  if (owner && element.contains(owner)) {
    const range = document.createRange();
    range.selectNodeContents(owner);
    range.setEnd(node, offset);
    return Number(owner.dataset.sourceStart) + range.toString().length;
  }
  const point = document.createRange();
  point.setStart(node, offset);
  for (const span of spans) {
    const spanRange = document.createRange();
    spanRange.selectNodeContents(span);
    if (point.compareBoundaryPoints(Range.START_TO_START, spanRange) <= 0) {
      return Number(span.dataset.sourceStart);
    }
  }
  const last = spans.at(-1);
  return last ? Number(last.dataset.sourceEnd) : 0;
}

export function PublishedManuscriptViewport({
  activeItemId,
  bookItems,
  bookPageStart = 1,
  bookTotalPages,
  chapterTitle,
  content,
  encodedReturnTo,
  facingPreviews = [],
  formatting = null,
  identity,
  initialBookPage = null,
  layout,
  readerModesEnabled = false,
  nextChapterHref,
  onNextBookPage,
  onPreviousBookPage,
  previousChapterHref,
  startAtLastPage = false,
  subtitle,
  workSlug,
  workTitle,
}: {
  activeItemId?: string;
  bookItems?: PublishedBookItem[] | null;
  bookPageStart?: number;
  bookTotalPages?: number;
  chapterTitle: string;
  content: string;
  encodedReturnTo?: string;
  facingPreviews?: ReaderFacingPagePreview[];
  formatting?: ChapterFormatting | null;
  identity: string;
  initialBookPage?: number | null;
  layout: PublicationLayoutSnapshot;
  readerModesEnabled?: boolean;
  nextChapterHref?: string | null;
  onNextBookPage?: (() => void) | null;
  onPreviousBookPage?: (() => void) | null;
  previousChapterHref?: string | null;
  startAtLastPage?: boolean;
  subtitle?: string | null;
  workSlug?: string;
  workTitle: string;
}) {
  const router = useRouter();
  const tools = usePublishedBookTools();
  const latestAnnotationsRef = useRef(tools?.annotations ?? []);
  useEffect(() => {
    latestAnnotationsRef.current = tools?.annotations ?? [];
  }, [tools?.annotations]);
  const savedPages = useMemo(() => splitPublishedPages(content, layout), [content, layout]);
  const currentItemId = activeItemId ?? "current-publication-item";
  const isContentsItem = bookItems?.some(
    (item) => item.structureItemId === currentItemId &&
      item.type === "special" && item.kind === "toc",
  ) ?? false;
  const currentBookItem = bookItems?.find((item) => item.structureItemId === currentItemId);
  const currentFormatting = currentBookItem
    ? (currentBookItem.type === "chapter" ? (currentBookItem.formatting ?? null) : null)
    : formatting;
  // Reader display preferences; the author's preview keeps the author's page.
  const [storedPreferences, setStoredPreferences] = useState<ReaderPreferences | null>(null);
  const preferences = readerModesEnabled
    ? (storedPreferences ?? parseReaderPreferences(null))
    : AUTHOR_PAGE_PREFERENCES;
  const [narrowPaper, setNarrowPaper] = useState<PaperSize | null>(null);
  const sheet = readerModesEnabled && narrowPaper ? narrowPaper : A5_PAPER;
  const bodyFontSize = preferences.typeface === "author" && preferences.fontSizeStep === 0
    ? READER_BODY_FONT_SIZE_PX
    : readerFontSizePx(preferences);
  const bodyLineHeight = preferences.typeface === "author" && preferences.fontSizeStep === 0
    ? READER_BODY_LINE_HEIGHT_PX
    : bodyFontSize * readerLineHeightRatio(preferences);
  const bookTypesetting = preferences.typeface === "book";
  const bodyFontFamily = (font: PublicationFont) =>
    bookTypesetting ? READER_BOOK_FONT_FAMILY : fontFamilies[font];
  const paginationKey = [
    currentItemId,
    preferences.typeface,
    bodyFontSize,
    sheet.width,
    sheet.height,
    content.length,
    JSON.stringify(currentFormatting?.paragraphs ?? []),
    layout.pageEnds.join(","),
    layout.typography.font,
    layout.typography.letterSpacing,
  ].join("|");
  const [measuredReaderPages, setMeasuredReaderPages] = useState<{
    key: string;
    ends: number[];
  } | null>(null);
  const readerEnds = readerModesEnabled && measuredReaderPages?.key === paginationKey
    ? measuredReaderPages.ends
    : null;
  const pages = useMemo(
    () => readerEnds ? readerTextPages(readerEnds) : savedPages,
    [readerEnds, savedPages],
  );
  const usesReaderReflow = readerEnds !== null;

  // This measurement consumes only the already-authorized current item.
  // Other/locked book sections remain redacted, and published pageEnds persist.
  useEffect(() => {
    if (!readerModesEnabled || !content || isContentsItem) return;
    let cancelled = false;
    let frame = 0;
    const measure = () => {
      if (cancelled) return;
      const ends = measureReaderA5PageEnds({
        content,
        firstBody: canonicalBodyBox(layout.page.firstBody, layout, sheet),
        continuationBody: canonicalBodyBox(layout.page.continuationBody, layout, sheet),
        fontFamily: bodyFontFamily(layout.typography.font),
        fontSize: bodyFontSize,
        formatting: currentFormatting,
        justify: bookTypesetting,
        letterSpacing: layout.typography.letterSpacing,
        lineHeight: bodyLineHeight,
      });
      if (cancelled || !ends) return;
      const changed = ends.length !== layout.pageEnds.length ||
        ends.some((end, index) => end !== layout.pageEnds[index]);
      if (changed) setMeasuredReaderPages({ key: paginationKey, ends });
    };
    void document.fonts.ready.then(() => {
      if (!cancelled) frame = window.requestAnimationFrame(measure);
    });
    return () => {
      cancelled = true;
      if (frame) window.cancelAnimationFrame(frame);
    };
  // paginationKey covers the preferences and paper used by the measurement.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, currentFormatting, isContentsItem, layout, paginationKey, readerModesEnabled]);
  const initialIndex = () => {
    if (startAtLastPage) return Math.max(0, pages.length - 1);
    const publishedIndex = typeof initialBookPage === "number"
      ? initialBookPage - bookPageStart
      : 0;
    const originalOffset = savedPages[Math.max(0, Math.min(savedPages.length - 1, publishedIndex))]?.start ?? 0;
    return findReaderPageForOffset(pages, originalOffset);
  };
  const [pageIndex, setPageIndex] = useState(initialIndex);
  const [displayMode, setDisplayMode] = useState<BookDisplayMode>(readerModesEnabled ? "book" : "single");
  const [isNarrow, setIsNarrow] = useState(false);
  const [scale, setScale] = useState(1);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!readerModesEnabled) return;
    let preferenceFrame = 0;
    try {
      const saved = window.localStorage.getItem(BOOK_MODE_STORAGE_KEY);
      if (saved === "book" || saved === "single") {
        preferenceFrame = window.requestAnimationFrame(() => setDisplayMode(saved));
      }
    } catch {
      // Private browsing without storage still supports both reader modes.
    }
    const media = window.matchMedia("(max-width: 58rem)");
    const update = () => setIsNarrow(media.matches);
    update();
    media.addEventListener("change", update);
    return () => {
      if (preferenceFrame) window.cancelAnimationFrame(preferenceFrame);
      media.removeEventListener("change", update);
    };
  }, [readerModesEnabled]);

  // Where the reader is, as a source offset: it survives re-pagination when
  // the type size, typeface or screen changes, and is remembered per book so
  // reopening the same section continues from the last page read.
  const lastPositionKey = readerModesEnabled && workSlug
    ? `${LAST_POSITION_STORAGE_PREFIX}${identity}:${workSlug}`
    : null;
  const routeKey = `${currentItemId}|${initialBookPage ?? ""}|${startAtLastPage ? "son" : ""}|${content.length}`;
  const routeKeyRef = useRef<string | null>(null);
  const readingOffsetRef = useRef<number | null>(null);
  const pagesSeenRef = useRef(pages);

  useEffect(() => {
    // A route can change the physical page without remounting this component.
    const frame = window.requestAnimationFrame(() => {
      if (routeKeyRef.current === routeKey && readingOffsetRef.current !== null) {
        setPageIndex(findReaderPageForOffset(pages, readingOffsetRef.current));
        return;
      }
      routeKeyRef.current = routeKey;
      let index = initialIndex();
      let offset = pages[index]?.start ?? 0;
      if (lastPositionKey && initialBookPage === null && !startAtLastPage) {
        try {
          const saved = JSON.parse(window.localStorage.getItem(lastPositionKey) ?? "null") as
            { itemId?: unknown; offset?: unknown } | null;
          if (saved?.itemId === currentItemId && typeof saved.offset === "number") {
            index = findReaderPageForOffset(pages, saved.offset);
            // Keep the exact place: these may still be the author's pages
            // until the reader's own pagination has been measured.
            offset = saved.offset;
          }
        } catch {
          // Without a readable saved place the section opens at its start.
        }
      }
      readingOffsetRef.current = offset;
      setPageIndex(index);
    });
    return () => window.cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey, bookPageStart, pages]);

  useEffect(() => {
    // A re-pagination is handled above; only real page turns move the place.
    if (pagesSeenRef.current !== pages) {
      pagesSeenRef.current = pages;
      return;
    }
    if (routeKeyRef.current !== routeKey) return;
    const offset = pages[pageIndex]?.start;
    if (typeof offset !== "number") return;
    readingOffsetRef.current = offset;
    if (!lastPositionKey) return;
    try {
      window.localStorage.setItem(
        lastPositionKey,
        JSON.stringify({ itemId: currentItemId, offset }),
      );
    } catch {
      // The place is still kept while this page stays open.
    }
  }, [currentItemId, lastPositionKey, pageIndex, pages, routeKey]);

  useEffect(() => {
    if (!readerModesEnabled) return;
    let frame = 0;
    try {
      const saved = parseReaderPreferences(
        window.localStorage.getItem(READER_PREFERENCES_STORAGE_KEY),
      );
      frame = window.requestAnimationFrame(() => setStoredPreferences(saved));
    } catch {
      // Without storage the default book preferences stay in use.
    }
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [readerModesEnabled]);

  function updatePreferences(patch: Partial<ReaderPreferences>) {
    const next = { ...preferences, ...patch };
    setStoredPreferences(next);
    try {
      window.localStorage.setItem(READER_PREFERENCES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // The choice remains available during this session.
    }
  }

  // Phones: size the sheet to the screen so text is not shrunk below reading size.
  useEffect(() => {
    if (!readerModesEnabled) return;
    let frame = 0;
    const update = () => {
      const stage = stageRef.current;
      if (!stage || !isNarrow) {
        setNarrowPaper(null);
        return;
      }
      const width = Math.round(Math.max(NARROW_PAPER_MIN_WIDTH, Math.min(A5_PAGE_WIDTH_PX, stage.clientWidth - 8)));
      const height = Math.round(Math.max(
        NARROW_PAPER_MIN_HEIGHT,
        Math.min(A5_PAGE_HEIGHT_PX, window.innerHeight - NARROW_PAPER_CHROME_HEIGHT),
      ));
      setNarrowPaper((current) =>
        current && current.width === width && Math.abs(current.height - height) < 80
          ? current
          : { width, height },
      );
    };
    frame = window.requestAnimationFrame(update);
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
    };
  }, [isNarrow, readerModesEnabled]);

  useEffect(() => {
    if (!readerModesEnabled) return;
    let frame = 0;
    try {
      const saved = parseReaderPreferences(
        window.localStorage.getItem(READER_PREFERENCES_STORAGE_KEY),
      );
      frame = window.requestAnimationFrame(() => setStoredPreferences(saved));
    } catch {
      // Without storage the default book preferences stay in use.
    }
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [readerModesEnabled]);

  function updatePreferences(patch: Partial<ReaderPreferences>) {
    const next = { ...preferences, ...patch };
    setStoredPreferences(next);
    try {
      window.localStorage.setItem(READER_PREFERENCES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // The choice remains available during this session.
    }
  }

  // Phones: size the sheet to the screen so text is not shrunk below reading size.
  useEffect(() => {
    if (!readerModesEnabled) return;
    let frame = 0;
    const update = () => {
      const stage = stageRef.current;
      if (!stage || !isNarrow) {
        setNarrowPaper(null);
        return;
      }
      const width = Math.round(Math.max(NARROW_PAPER_MIN_WIDTH, Math.min(A5_PAGE_WIDTH_PX, stage.clientWidth - 8)));
      const height = Math.round(Math.max(
        NARROW_PAPER_MIN_HEIGHT,
        Math.min(A5_PAGE_HEIGHT_PX, window.innerHeight - NARROW_PAPER_CHROME_HEIGHT),
      ));
      setNarrowPaper((current) =>
        current && current.width === width && Math.abs(current.height - height) < 80
          ? current
          : { width, height },
      );
    };
    frame = window.requestAnimationFrame(update);
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
    };
  }, [isNarrow, readerModesEnabled]);

  function chooseMode(next: BookDisplayMode) {
    setDisplayMode(next);
    try {
      window.localStorage.setItem(BOOK_MODE_STORAGE_KEY, next);
    } catch {
      // The choice remains available during this session.
    }
  }

  // The server has already redacted other book items. Reflow only the active
  // item's authorized text; use untouched source pages for neighbouring items.
  const bookPages = useMemo<BookPage[]>(() => {
    if (bookItems?.length) {
      let displayGlobal = 0;
      let publishedGlobal = 0;
      return bookItems.flatMap((item) => {
        const originalStart = publishedGlobal;
        publishedGlobal += item.layout.pageEnds.length;
        const current = item.structureItemId === currentItemId;
        const sourcePages = splitPublishedPages(item.content, item.layout);
        const itemPages = current ? pages : sourcePages;
        return itemPages.map((page, index) => {
          const publishedIndex = current
            ? findReaderPageForOffset(sourcePages, page.start)
            : index;
          return {
            content: item.content,
            formatting: item.type === "chapter" ? (item.formatting ?? null) : null,
            globalNumber: ++displayGlobal,
            publishedGlobalNumber: originalStart + publishedIndex + 1,
            itemId: item.structureItemId,
            isContentsPage: item.type === "special" && item.kind === "toc",
            isChapter: item.type === "chapter",
            layout: item.layout,
            localIndex: index,
            pageEnd: page.end,
            pageStart: page.start,
            previewText: current ? null : facingPreviews.find((candidate) =>
              candidate.itemId === item.structureItemId && candidate.localIndex === index,
            )?.text ?? null,
            subtitle: item.subtitle,
            title: item.title,
          } satisfies BookPage;
        });
      });
    }
    return pages.map((page, index) => ({
      content,
      formatting,
      globalNumber: bookPageStart + index,
      publishedGlobalNumber: bookPageStart + findReaderPageForOffset(savedPages, page.start),
      itemId: currentItemId,
      isContentsPage: false,
      isChapter: true,
      layout,
      localIndex: index,
      pageEnd: page.end,
      pageStart: page.start,
      previewText: null,
      subtitle: subtitle ?? null,
      title: chapterTitle,
    } satisfies BookPage));
  }, [bookItems, bookPageStart, chapterTitle, content, currentItemId, facingPreviews, formatting, layout, pages, savedPages, subtitle]);

  const currentDisplayStart = bookPages.find((page) => page.itemId === currentItemId)?.globalNumber ?? bookPageStart;
  const globalPageNumber = currentDisplayStart + Math.min(pageIndex, pages.length - 1);
  const globalPageTotal = bookItems?.length
    ? bookPages.length
    : Math.max(globalPageNumber, (bookTotalPages ?? bookPageStart + savedPages.length - 1) - savedPages.length + pages.length);
  const spreadMode = readerModesEnabled && displayMode === "book" && !isNarrow;
  const leftNumber = globalPageNumber % 2 === 0 ? globalPageNumber : globalPageNumber - 1;
  const visibleNumbers = useMemo(() => spreadMode
    ? [leftNumber, leftNumber + 1]
    : [globalPageNumber], [spreadMode, leftNumber, globalPageNumber]);
  const visiblePages = useMemo(() => visibleNumbers.map(
    (number) => bookPages.find((page) => page.globalNumber === number) ?? null,
  ), [visibleNumbers, bookPages]);
  const visibleCurrentIndices = visiblePages
    .filter((page): page is BookPage => page !== null && page.itemId === currentItemId)
    .map((page) => page.localIndex);
  const currentPublishedPage = bookPages.find(
    (page) => page.itemId === currentItemId && page.localIndex === pageIndex,
  )?.publishedGlobalNumber ?? null;
  const activeChapterProgress = Math.round(
    ((Math.max(pageIndex, ...visibleCurrentIndices) + 1) / Math.max(1, pages.length)) * 100,
  );

  const measureScale = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const referenceWidth = sheet.width;
    const referenceHeight = sheet.height;
    const availableWidth = Math.max(1, stage.clientWidth - 8);
    const availableHeight = Math.max(540, window.innerHeight - 180);
    // Facing sheets share a spine; reserve no artificial gap between them.
    const naturalWidth = spreadMode ? referenceWidth * 2 : referenceWidth;
    const naturalHeight = referenceHeight;
    const nextScale = Math.min(
      readerModesEnabled ? (spreadMode ? 1.55 : 1.8) : 1,
      availableWidth / naturalWidth,
      availableHeight / naturalHeight,
    );
    setScale(Math.max(0.2, nextScale));
  }, [sheet.height, sheet.width, readerModesEnabled, spreadMode]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const frame = window.requestAnimationFrame(measureScale);
    const observer = new ResizeObserver(measureScale);
    observer.observe(stage);
    window.addEventListener("resize", measureScale);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measureScale);
    };
  }, [measureScale]);

  useEffect(() => {
    const chapter = document.getElementById("bolum-metni");
    if (!chapter) return;
    chapter.dataset.readingMode = "paged";
    chapter.dataset.pageProgress = String(activeChapterProgress);
    window.dispatchEvent(new Event(READING_PAGE_PROGRESS_EVENT));
    return () => {
      delete chapter.dataset.readingMode;
      delete chapter.dataset.pageProgress;
    };
  }, [activeChapterProgress]);

  useEffect(() => {
    const request = tools?.navigateRequest;
    if (!request) return;
    const frame = window.requestAnimationFrame(() => {
      if (typeof request.pageIndex === "number") {
        // A saved point's y coordinate refines its text location when reflowed.
        const storedPoint = latestAnnotationsRef.current.find((item) => item.id === request.annotationId);
        const originalPoint = storedPoint
          ? parsePersonalPagePointAnchor(storedPoint.pathData)
          : null;
        const old = savedPages[Math.max(0, Math.min(savedPages.length - 1, request.pageIndex))];
        const offset = originalPoint
          ? sourceOffsetForPagePoint(savedPages, originalPoint.pageIndex, originalPoint.y)
          : (old?.start ?? 0);
        setPageIndex(findReaderPageForOffset(pages, offset));
      } else if (typeof request.startOffset === "number") {
        setPageIndex(findReaderPageForOffset(pages, request.startOffset));
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pages, savedPages, tools?.navigateRequest]);

  function blockInteraction(event: SyntheticEvent) {
    event.preventDefault();
  }

  const encodedBookReturn = encodedReturnTo ?? encodeURIComponent(workSlug ? `/kitap/${workSlug}` : "/eserler");
  const coverHref = workSlug
    ? `/oku/${workSlug}/kapak?from=${encodedBookReturn}`
    : null;
  const contentsHref = workSlug
    ? `/oku/${workSlug}/icindekiler?from=${encodedBookReturn}`
    : null;

  function navigateToGlobal(target: number) {
    if (target < 1) {
      if (coverHref) router.push(coverHref);
      else if (onPreviousBookPage) onPreviousBookPage();
      else if (previousChapterHref) router.push(previousChapterHref);
      return;
    }
    if (target > globalPageTotal) {
      if (onNextBookPage) onNextBookPage();
      else if (nextChapterHref) router.push(nextChapterHref);
      return;
    }
    const destination = bookPages.find((page) => page.globalNumber === target);
    if (!destination) {
      if (target < globalPageNumber && previousChapterHref) router.push(previousChapterHref);
      else if (nextChapterHref) router.push(nextChapterHref);
      return;
    }
    if (destination.itemId === currentItemId) {
      setPageIndex(destination.localIndex);
      return;
    }
    const item = bookItems?.find((candidate) => candidate.structureItemId === destination.itemId);
    if (item && workSlug) {
      router.push(
        `${publishedBookItemHref(workSlug, item)}?from=${encodedBookReturn}&sayfa=${destination.publishedGlobalNumber}`,
      );
    }
  }

  function goPrevious() {
    navigateToGlobal(spreadMode ? leftNumber - 1 : globalPageNumber - 1);
  }

  function goNext() {
    navigateToGlobal(spreadMode ? leftNumber + 2 : globalPageNumber + 1);
  }

  // The final right-hand page can be visible while the active left page is
  // one page earlier. Do not offer a next turn into a non-existent spread.
  const lastVisiblePageNumber = spreadMode
    ? Math.min(globalPageTotal, leftNumber + 1)
    : globalPageNumber;
  const hasNextBookPage = Boolean(onNextBookPage || nextChapterHref);
  const atLastVisiblePage = lastVisiblePageNumber >= globalPageTotal && !hasNextBookPage;
  const atFirstVisiblePage = globalPageNumber <= 1 && !coverHref && !onPreviousBookPage && !previousChapterHref;

  const annotations = tools?.annotations ?? [];
  const activeTool = tools?.activeTool ?? null;
  const textSelectionMode =
    activeTool === "highlight" || activeTool === "underline" || activeTool === "note";
  const pointMode = activeTool === "pin" || activeTool === "reading_position";
  const eraserMode = activeTool === "eraser";

  // Navigation never captures typing, dialogs or active personal annotations.
  useEffect(() => {
    if (!readerModesEnabled) return;
    function handlePageKeys(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || activeTool) return;
      if (event.target instanceof Element && event.target.closest("input,textarea,select,button,a,summary,[contenteditable='true'],[role='dialog']")) return;
      if (event.key === "ArrowLeft" && !atFirstVisiblePage) {
        event.preventDefault();
        goPrevious();
      } else if (event.key === "ArrowRight" && !atLastVisiblePage) {
        event.preventDefault();
        goNext();
      }
    }
    window.addEventListener("keydown", handlePageKeys);
    return () => window.removeEventListener("keydown", handlePageKeys);
  // Navigation functions intentionally capture the current physical spread.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readerModesEnabled, activeTool, atFirstVisiblePage, atLastVisiblePage, globalPageNumber, spreadMode]);

  // Phones: swipe left/right to turn the page, unless a reading tool is active.
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  function handleSwipeStart(event: ReactTouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    swipeStartRef.current = readerModesEnabled && !activeTool && event.touches.length === 1 && touch
      ? { x: touch.clientX, y: touch.clientY }
      : null;
  }
  function handleSwipeEnd(event: ReactTouchEvent<HTMLDivElement>) {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch || activeTool) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0 && !atLastVisiblePage) goNext();
    else if (dx > 0 && !atFirstVisiblePage) goPrevious();
  }

  function handleTextSelectionEnd(
    event: ReactPointerEvent<HTMLDivElement>,
    page: BookPage,
  ) {
    if (!tools || !textSelectionMode || page.itemId !== currentItemId) return;
    const element = event.currentTarget;
    window.requestAnimationFrame(() => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount !== 1 || selection.isCollapsed) {
        tools.setStatus("Metin seçimi yakalanamadı. Tekrar deneyebilirsin.");
        return;
      }
      const range = selection.getRangeAt(0);
      if (!element.contains(range.startContainer) || !element.contains(range.endContainer)) {
        tools.setStatus("İşaretlemek için yalnızca kitap metni içinden seçim yap.");
        return;
      }
      const sourceStart = sourceOffsetWithin(element, range.startContainer, range.startOffset);
      const sourceEnd = sourceOffsetWithin(element, range.endContainer, range.endOffset);
      const startOffset = Math.min(sourceStart, sourceEnd);
      const endOffset = Math.max(sourceStart, sourceEnd);
      const selectedText = page.content.slice(startOffset, endOffset);
      if (!selectedText || endOffset <= startOffset) {
        tools.setStatus("Metin seçimi doğrulanamadı.");
        return;
      }
      void tools.applyTextAnchor({ endOffset, selectedText, startOffset }).then((saved) => {
        if (saved && activeTool !== "note") selection.removeAllRanges();
      });
    });
  }

  function handlePagePoint(event: ReactPointerEvent<HTMLElement>, page: BookPage) {
    if (!tools || page.itemId !== currentItemId || !pointMode || event.button !== 0) return;
    if (
      event.target instanceof Element &&
      event.target.closest("[data-personal-book-annotation='true']")
    ) return;
    const rectangle = event.currentTarget.getBoundingClientRect();
    const clickY = clamp01((event.clientY - rectangle.top) / Math.max(1, rectangle.height));
    const clickX = clamp01((event.clientX - rectangle.left) / Math.max(1, rectangle.width));
    // Store NEW reader points in original page coordinates, so the signed
    // publication, bookmark list, and previously saved annotation IDs survive.
    const sourceOffset = page.pageStart +
      Math.round((page.pageEnd - page.pageStart) * clickY);
    const sourcePageIndex = usesReaderReflow
      ? findReaderPageForOffset(savedPages, sourceOffset)
      : page.localIndex;
    const sourcePage = savedPages[sourcePageIndex];
    const sourceY = usesReaderReflow && sourcePage
      ? clamp01((sourceOffset - sourcePage.start) / Math.max(1, sourcePage.end - sourcePage.start))
      : clickY;
    void tools.applyPagePointAnchor({
      pageIndex: sourcePageIndex,
      x: clickX,
      y: sourceY,
    });
  }

  function segmentClass(segment: PageTextSegment) {
    return [
      segment.annotations.some((item) => item.type === "highlight") ? styles.annotationHighlight : "",
      segment.annotations.some((item) => item.type === "underline") ? styles.annotationUnderline : "",
      segment.annotations.some((item) => item.type === "note") ? styles.annotationNote : "",
      segment.annotations.length > 0 ? styles.annotationText : "",
    ].filter(Boolean).join(" ");
  }

  function segmentStyle(segment: PageTextSegment) {
    return {
      // Authored per-range point sizes remain in saved metadata, but body text
      // is displayed consistently at 11 pt. Bold/italic/underline remain.
      fontSize: undefined,
      fontStyle: segment.marks.includes("italic") ? "italic" : undefined,
      fontWeight: segment.marks.includes("bold") ? 700 : undefined,
      textDecorationLine: segment.marks.includes("underline") ? "underline" : undefined,
    } satisfies CSSProperties;
  }

  function handleSegmentClick(
    event: ReactPointerEvent<HTMLSpanElement>,
    segment: PageTextSegment,
  ) {
    if (!tools || segment.annotations.length === 0) return;
    const annotation = segment.annotations.find((item) => item.type === "note")
      ?? segment.annotations[segment.annotations.length - 1];
    if (eraserMode) {
      event.preventDefault();
      event.stopPropagation();
      void tools.deleteAnnotation(annotation.id);
      return;
    }
    if (annotation.type === "note") {
      event.stopPropagation();
      tools.setOpenNoteId(annotation.id);
    }
  }

  function paper(page: BookPage | null, slot: number) {
    const inCurrentItem = page?.itemId === currentItemId;
    const pageLayout = page?.layout ?? layout;
    const renderWidth = sheet.width * scale;
    const renderHeight = sheet.height * scale;
    if (!page) {
      return (
        <div aria-hidden="true" className={styles.blankFrame} key={`blank-${slot}`}
          style={{ width: `${renderWidth}px`, height: `${renderHeight}px` }} />
      );
    }
    const bodyBox = canonicalBodyBox(
      page.localIndex === 0
        ? pageLayout.page.firstBody
        : pageLayout.page.continuationBody,
      pageLayout,
      sheet,
    );
    const fontFamily = bodyFontFamily(pageLayout.typography.font);
    const headerTop = Math.max(24, bodyBox.top - 118);
    const headerHeight = Math.max(0, bodyBox.top - headerTop - 10);
    // Publication subtitles are platform editor instructions, not authored book text.
    // Keep them in immutable snapshots; do not print them in the Reader.
    // Fit the physical page title inside the actual space before the authored body.
    const isBookSectionHeading = page.isContentsPage || page.isChapter;
    // Contents and chapters are typeset as book section headings, not as
    // an oversized duplicate of the writer's typewriter-format body.
    const headerShowsWorkTitle = !isBookSectionHeading && headerHeight >= 64;
    const availableTitleHeight = Math.max(0, headerHeight - (headerShowsWorkTitle ? 24 : 0));
    const titleFontSize = isBookSectionHeading
      ? Math.min(
          page.isContentsPage ? 27 : 25,
          Math.max(16, Math.min(
            availableTitleHeight / 1.35,
            bodyBox.width / Math.max(1, page.title.length * 0.62),
          )),
        )
      : Math.min(
          39.2,
          Math.max(14, Math.min(
            availableTitleHeight / 1.12,
            bodyBox.width / Math.max(1, page.title.length * 0.55),
          )),
        );
    const ownAnnotations = inCurrentItem ? annotations : [];
    const visibleText = inCurrentItem ? page.content : (page.previewText ?? "");
    // A facing item carries only one physical-page excerpt, never its full text.
    // Shift formatting offsets to that excerpt without altering the author snapshot.
    const segmentFormatting = inCurrentItem || !page.formatting
      ? page.formatting
      : {
          ...page.formatting,
          contentLength: visibleText.length,
          marks: page.formatting.marks.map((mark) => ({
            ...mark,
            start: mark.start - page.pageStart,
            end: mark.end - page.pageStart,
          })),
          fontSizes: page.formatting.fontSizes.map((size) => ({
            ...size,
            start: size.start - page.pageStart,
            end: size.end - page.pageStart,
          })),
          paragraphs: page.formatting.paragraphs.map((paragraph) => ({
            ...paragraph,
            start: paragraph.start - page.pageStart,
            end: paragraph.end - page.pageStart,
          })),
        };
    const isPhysicalContentsPage = page.isContentsPage;
    const physicalPageItemId = page.itemId;
    // Automatic physical contents text stays unchanged, but chapter titles
    // navigate directly to their published item when no annotation tool is active.
    function contentsText(text: string) {
      if (!isPhysicalContentsPage || !bookItems || !workSlug) return text;
      return text.split(/(\n\n)/u).map((part, partIndex) => {
        const target = bookItems.find((item) =>
          item.structureItemId !== physicalPageItemId && item.title.trim() === part.trim(),
        );
        if (!target) return part;
        return (
          <Link
            className={styles.contentsLink}
            href={`${publishedBookItemHref(workSlug, target)}?from=${encodedBookReturn}`}
            key={`${target.structureItemId}-${partIndex}`}
            onClick={(event) => { if (activeTool) event.preventDefault(); }}
          >
            {part}
          </Link>
        );
      });
    }

    const textStart = inCurrentItem ? page.pageStart : 0;
    const textEnd = inCurrentItem ? page.pageEnd : visibleText.length;
    // One block per author line carries the writer's paragraph format
    // (heading, alignment, indent, list, quote), exactly as in the editor.
    const pageBlocks = readerParagraphBlocks(
      visibleText,
      textStart,
      textEnd,
      segmentFormatting,
    ).map((block) => ({
      ...block,
      segments: buildPageSegments({
        annotations: ownAnnotations,
        content: visibleText,
        formatting: segmentFormatting,
        pageEnd: block.end,
        pageStart: block.start,
      }),
    }));
    const pagePointAnnotations = ownAnnotations.flatMap((annotation) => {
      const point = parsePersonalPagePointAnchor(annotation.pathData);
      if (!point) return [];
      if (!usesReaderReflow) {
        return point.pageIndex === page.localIndex
          ? [{ annotation, x: point.x, y: point.y }]
          : [];
      }
      // A legacy point can be re-anchored visually without mutating its
      // original pageIndex, path data, or note. Its position is approximate.
      const sourceOffset = sourceOffsetForPagePoint(savedPages, point.pageIndex, point.y);
      const readerIndex = findReaderPageForOffset(pages, sourceOffset);
      if (readerIndex !== page.localIndex) return [];
      const position = clamp01(
        (sourceOffset - page.pageStart) / Math.max(1, page.pageEnd - page.pageStart),
      );
      const relativeTop = bodyBox.top / sheet.height;
      const relativeHeight = bodyBox.height / sheet.height;
      return [{
        annotation,
        x: point.x,
        y: clamp01(relativeTop + relativeHeight * (0.05 + 0.9 * position)),
      }];
    });
    const locked = !visibleText && page.pageEnd > page.pageStart;
    return (
      <div className={styles.pageFrame} key={page.globalNumber}
        style={{ width: `${renderWidth}px`, height: `${renderHeight}px` }}>
        <article
          aria-label={inCurrentItem && usesReaderReflow
            ? `Okuma sayfası ${page.localIndex + 1} / ${pages.length}`
            : `Yayın sayfası ${page.globalNumber} / ${globalPageTotal}`}
          className={styles.page}
          data-reader-paper-format="a5"
          data-personal-book-tool={inCurrentItem ? (activeTool ?? "none") : "none"}
          data-text-selection={inCurrentItem && textSelectionMode ? "true" : "false"}
          data-book-visible-page={page.globalNumber}
          onContextMenu={blockInteraction}
          onCopy={blockInteraction}
          onCut={blockInteraction}
          onDragStart={blockInteraction}
          onPointerUp={(event) => handlePagePoint(event, page)}
          style={{
            width: `${sheet.width}px`,
            height: `${sheet.height}px`,
            transform: `scale(${scale})`,
          }}
        >
          {page.localIndex === 0 && headerHeight >= 24 ? (
            <header className={`${styles.pageHeader} ${isBookSectionHeading ? styles.bookSectionHeader : ""} ${page.isContentsPage ? styles.contentsHeader : ""}`} style={{
              fontFamily: isBookSectionHeading ? 'Georgia, "Times New Roman", serif' : fontFamily,
              height: `${headerHeight}px`,
              left: `${bodyBox.left}px`,
              top: `${headerTop}px`,
              width: `${bodyBox.width}px`,
            }}>
              {headerShowsWorkTitle ? <span>{workTitle}</span> : null}
              <strong style={{ fontSize: `${titleFontSize}px` }}>{page.title}</strong>
            </header>
          ) : null}
          {locked ? (
            <div className={styles.lockedPage} role="note">
              Bu sayfayı okumak için erişim hakkı gerekli.
            </div>
          ) : (
            <div
              className={styles.pageText}
              onPointerUp={(event) => handleTextSelectionEnd(event, page)}
              style={{
                left: `${bodyBox.left}px`,
                top: `${bodyBox.top}px`,
                width: `${bodyBox.width}px`,
                height: `${bodyBox.height}px`,
                fontFamily,
                fontSize: `${bodyFontSize}px`,
                lineHeight: `${bodyLineHeight}px`,
                // Book typesetting: justified, hyphenated Turkish lines.
                textAlign: bookTypesetting ? "justify" : undefined,
                hyphens: bookTypesetting ? "auto" : undefined,
                letterSpacing: `${pageLayout.typography.letterSpacing}px`,
              }}
            >
              {pageBlocks.map((block) => (
                <div
                  className={styles.pageLine}
                  data-list={block.format?.list ?? "none"}
                  data-paragraph-style={block.format?.style ?? "paragraph"}
                  key={`line-${block.start}-${block.end}`}
                  style={readerParagraphBoxStyle(block.format)}
                >
                  {block.marker ? (
                    <span aria-hidden="true" className={styles.listMarker}>{block.marker}</span>
                  ) : null}
                  {block.segments.map((segment) => (
                    <span
                      className={segmentClass(segment)}
                      data-personal-book-annotation={segment.annotations.length > 0 ? "true" : undefined}
                      data-source-end={inCurrentItem ? segment.end : undefined}
                      data-source-start={inCurrentItem ? segment.start : undefined}
                      key={`${segment.start}-${segment.end}`}
                      onPointerUp={(event) => {
                        if (inCurrentItem) handleSegmentClick(event, segment);
                      }}
                      style={segmentStyle(segment)}
                    >
                      {contentsText(segment.text)}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          )}
          {pagePointAnnotations.map(({ annotation, x, y }) => (
            <button
              aria-label={annotation.type === "reading_position" ? "Kaldığım yer işareti" : "Kişisel iğne"}
              className={styles.pointAnnotation}
              data-personal-book-annotation="true"
              data-reading-position={annotation.type === "reading_position" ? "true" : "false"}
              key={annotation.id}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                if (eraserMode) void tools?.deleteAnnotation(annotation.id);
              }}
              style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
              type="button"
            >
              <span aria-hidden="true">{annotation.type === "reading_position" ? "⌑" : "⌖"}</span>
            </button>
          ))}
          <div aria-hidden="true" className={styles.watermarkLayer}>
            {watermarkCopies.map((copy) => (
              <span key={copy}>{identity} · İlkOku güvenli okuma</span>
            ))}
          </div>
          {/* A printed book shows only the folio; totals live in the status bar. */}
          <span aria-hidden="true" className={styles.pageNumber}>
            {inCurrentItem && usesReaderReflow
              ? page.localIndex + 1
              : page.globalNumber}
          </span>
        </article>
        {!inCurrentItem && (
          <button
            className={styles.activatePage}
            onClick={() => navigateToGlobal(page.globalNumber)}
            type="button"
          >Bu sayfayı aç ve işaretle</button>
        )}
      </div>
    );
  }

  return (
    <div
      className={styles.shell}
      data-book-display-mode={spreadMode ? "book" : "single"}
      data-book-page-number={globalPageNumber}
      data-book-page-total={globalPageTotal}
      data-publication-layout-version={layout.version}
      data-publication-page-count={savedPages.length}
      data-reader-page-count={pages.length}
      data-reader-reflow={usesReaderReflow ? "true" : "false"}
      data-reader-theme={readerModesEnabled ? preferences.theme : undefined}
      data-reader-typeface={readerModesEnabled ? preferences.typeface : undefined}
    >
      {readerModesEnabled ? <nav aria-label="Kitap görünümü ve bölümler" className={styles.bookToolbar}>
        <div aria-label="Okuma görünümü" className={styles.modeOptions} role="group">
          <button aria-pressed={spreadMode} disabled={isNarrow} onClick={() => chooseMode("book")} type="button">
            Kitap
          </button>
          <button aria-pressed={!spreadMode} onClick={() => chooseMode("single")} type="button">
            Tek Sayfa
          </button>
        </div>
        <details className={styles.readerSettings}>
          <summary>
            <span aria-hidden="true">Aa</span> Okuma ayarları
          </summary>
          <div className={styles.readerSettingsPanel}>
            <div aria-label="Yazı görünümü" className={styles.settingsRow} role="group">
              <span>Yazı</span>
              <button aria-pressed={preferences.typeface === "book"} onClick={() => updatePreferences({ typeface: "book" })} type="button">Kitap</button>
              <button aria-pressed={preferences.typeface === "author"} onClick={() => updatePreferences({ typeface: "author" })} type="button">Yazarın sayfası</button>
            </div>
            <div aria-label="Yazı boyutu" className={styles.settingsRow} role="group">
              <span>Boyut</span>
              <button aria-label="Yazıyı küçült" disabled={preferences.fontSizeStep <= 0} onClick={() => updatePreferences({ fontSizeStep: preferences.fontSizeStep - 1 })} type="button">A−</button>
              <output aria-live="polite">{preferences.fontSizeStep + 1} / {READER_FONT_SIZES.length}</output>
              <button aria-label="Yazıyı büyüt" disabled={preferences.fontSizeStep >= READER_FONT_SIZES.length - 1} onClick={() => updatePreferences({ fontSizeStep: preferences.fontSizeStep + 1 })} type="button">A+</button>
            </div>
            <div aria-label="Sayfa rengi" className={styles.settingsRow} role="group">
              <span>Tema</span>
              <button aria-pressed={preferences.theme === "light"} onClick={() => updatePreferences({ theme: "light" })} type="button">Açık</button>
              <button aria-pressed={preferences.theme === "sepia"} onClick={() => updatePreferences({ theme: "sepia" })} type="button">Sepya</button>
              <button aria-pressed={preferences.theme === "dark"} onClick={() => updatePreferences({ theme: "dark" })} type="button">Karanlık</button>
            </div>
          </div>
        </details>
        <div className={styles.bookLinks}>
          {coverHref ? <button onClick={() => router.push(coverHref)} type="button">Kapak</button> : null}
          {contentsHref ? <button onClick={() => router.push(contentsHref)} type="button">İçindekiler</button> : null}
        </div>
      </nav> : null}
      <div aria-label={spreadMode ? "Açık kitap" : "Tek kitap sayfası"}
        className={styles.stage}
        onTouchEnd={handleSwipeEnd}
        onTouchStart={handleSwipeStart}
        ref={stageRef}>
        <div className={spreadMode ? styles.spread : styles.singlePage} data-page-spread={spreadMode ? "facing" : "single"}>
          {visiblePages.map((page, slot) => paper(page, slot))}
        </div>
        {readerModesEnabled ? (
          <div className={styles.pageTurnRail} aria-label="Kitap sayfası çevirme araçları" role="group">
            <button className={styles.turnPrevious} aria-label="Önceki sayfayı çevir" disabled={atFirstVisiblePage} onClick={goPrevious} type="button">←</button>
            <button className={styles.turnNext} aria-label="Sonraki sayfayı çevir" disabled={atLastVisiblePage} onClick={goNext} type="button">→</button>
          </div>
        ) : null}
      </div>
      <nav aria-label="Yayın sayfası geçişleri" className={styles.controls}>
        <button disabled={atFirstVisiblePage}
          onClick={goPrevious} type="button">
          <span aria-hidden="true">←</span> Önceki Sayfa
        </button>
        <div aria-live="polite" className={styles.status}>
          <strong>{usesReaderReflow
            ? `Bölümde ${spreadMode
              ? visiblePages.filter((page): page is BookPage => page !== null && page.itemId === currentItemId)
                .map((page) => page.localIndex + 1).join("–")
              : pageIndex + 1} / ${pages.length}`
            : `Sayfa ${spreadMode
              ? visiblePages.filter((page): page is BookPage => page !== null).map((page) => page.globalNumber).join("–")
              : globalPageNumber} / ${globalPageTotal}`}</strong>
          {usesReaderReflow && currentPublishedPage ? (
            // Same numbering as the contents page and the book's page list.
            <small>Kitap s. {currentPublishedPage}{bookTotalPages ? ` / ${bookTotalPages}` : ""}</small>
          ) : null}
        </div>
        <button disabled={atLastVisiblePage}
          onClick={goNext} type="button">
          Sonraki Sayfa <span aria-hidden="true">→</span>
        </button>
      </nav>
    </div>
  );
}
