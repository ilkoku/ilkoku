import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import test from "node:test";
import ts from "typescript";

function sameJson(actual, expected) {
  assert.equal(JSON.stringify(actual), JSON.stringify(expected));
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = (path) => readFileSync(join(ROOT, path), "utf8");

function loadModule(path, context = {}) {
  const output = ts.transpileModule(source(path), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const exports = {};
  runInNewContext(output, { exports, ...context });
  return exports;
}

const formattingModule = loadModule("src/features/works/rich-text-formatting.ts");
const { adjustFormattingForContentChange, emptyChapterFormatting } = formattingModule;

function formattingFor(content, { marks = [], paragraphs = [], fontSizes = [] } = {}) {
  return { ...emptyChapterFormatting(content.length), marks, paragraphs, fontSizes };
}

function paragraph(start, end, patch = {}) {
  return { alignment: "left", end, indent: 0, list: "none", start, style: "paragraph", ...patch };
}

test("typing inside bold text keeps the bold range and extends it", () => {
  const before = "Bir gün çok güzel bir şey oldu.";
  const after = "Bir gün çok çok güzel bir şey oldu.";
  const next = adjustFormattingForContentChange(
    formattingFor(before, { marks: [{ type: "bold", start: 8, end: 17 }] }),
    before,
    after,
  );
  assert.equal(JSON.stringify(next.marks), JSON.stringify([{ type: "bold", start: 8, end: 21 }]));
});

test("typing at the edge of a mark stays outside it", () => {
  const before = "abc KALIN def";
  const atStart = adjustFormattingForContentChange(
    formattingFor(before, { marks: [{ type: "bold", start: 4, end: 9 }] }),
    before,
    "abc xKALIN def",
  );
  assert.equal(JSON.stringify(atStart.marks), JSON.stringify([{ type: "bold", start: 5, end: 10 }]));
  const atEnd = adjustFormattingForContentChange(
    formattingFor(before, { marks: [{ type: "bold", start: 4, end: 9 }] }),
    before,
    "abc KALINx def",
  );
  assert.equal(JSON.stringify(atEnd.marks), JSON.stringify([{ type: "bold", start: 4, end: 9 }]));
});

test("deleting part of a mark only removes the deleted characters", () => {
  const before = "abc KALIN def";
  const next = adjustFormattingForContentChange(
    formattingFor(before, { marks: [{ type: "italic", start: 4, end: 9 }] }),
    before,
    "abc KAL def",
  );
  assert.equal(JSON.stringify(next.marks), JSON.stringify([{ type: "italic", start: 4, end: 7 }]));
});

test("Enter in the middle of a heading keeps both halves as headings", () => {
  const before = "Büyük Başlık\nmetin";
  const next = adjustFormattingForContentChange(
    formattingFor(before, { paragraphs: [paragraph(0, 12, { style: "heading", alignment: "center" })] }),
    before,
    "Büyük\n Başlık\nmetin",
  );
  sameJson(
    next.paragraphs.map((item) => [item.start, item.end, item.style]),
    [[0, 5, "heading"], [6, 13, "heading"]],
  );
});

test("Enter at the end of a heading starts an ordinary paragraph", () => {
  const before = "Başlık\nmetin";
  const next = adjustFormattingForContentChange(
    formattingFor(before, { paragraphs: [paragraph(0, 6, { style: "heading" })] }),
    before,
    "Başlık\n\nmetin",
    7,
  );
  sameJson(next.paragraphs.map((item) => [item.start, item.end, item.style]), [[0, 6, "heading"]]);
});

test("Enter at the end of a list item continues the list", () => {
  const before = "madde bir\nson";
  const next = adjustFormattingForContentChange(
    formattingFor(before, { paragraphs: [paragraph(0, 9, { list: "bullet" })] }),
    before,
    "madde bir\n\nson",
    10,
  );
  sameJson(
    next.paragraphs.map((item) => [item.start, item.end, item.list]),
    [[0, 9, "bullet"], [10, 10, "bullet"]],
  );
});

test("joining two paragraphs keeps the first paragraph's format", () => {
  const before = "Ortada\nSağda";
  const next = adjustFormattingForContentChange(
    formattingFor(before, {
      paragraphs: [paragraph(0, 6, { alignment: "center" }), paragraph(7, 12, { alignment: "right" })],
    }),
    before,
    "OrtadaSağda",
  );
  sameJson(next.paragraphs.map((item) => [item.start, item.end, item.alignment]), [[0, 11, "center"]]);
});

test("edits elsewhere shift later formats unchanged", () => {
  const before = "ilk\nOrtada KALIN";
  const next = adjustFormattingForContentChange(
    formattingFor(before, {
      marks: [{ type: "bold", start: 11, end: 16 }],
      paragraphs: [paragraph(4, 16, { alignment: "center", indent: 2 })],
    }),
    before,
    "ilk satır\nOrtada KALIN",
  );
  assert.equal(JSON.stringify(next.marks), JSON.stringify([{ type: "bold", start: 17, end: 22 }]));
  sameJson(next.paragraphs.map((item) => [item.start, item.end, item.alignment, item.indent]), [[10, 22, "center", 2]]);
});

test("pressing Enter in a list keeps an empty item ready, typing fills it, Enter twice ends it", () => {
  const before = "madde bir\nson";
  const afterEnter = "madde bir\n\nson";
  const step1 = adjustFormattingForContentChange(
    formattingFor(before, { paragraphs: [paragraph(0, 9, { list: "number" })] }),
    before,
    afterEnter,
    10,
  );
  sameJson(step1.paragraphs.map((item) => [item.start, item.end, item.list]), [[0, 9, "number"], [10, 10, "number"]]);
  const typed = "madde bir\nx\nson";
  const step2 = adjustFormattingForContentChange(step1, afterEnter, typed, 11);
  sameJson(step2.paragraphs.map((item) => [item.start, item.end, item.list]), [[0, 9, "number"], [10, 11, "number"]]);
  const step3 = adjustFormattingForContentChange(step1, afterEnter, "madde bir\n\n\nson", 11);
  sameJson(step3.paragraphs.map((item) => [item.start, item.end, item.list]), [[0, 9, "number"]]);
});

const reflowModule = loadModule("src/features/reading/reader-a5-reflow.ts");

test("reader lays out each author line with the writer's paragraph format", () => {
  const content = "Başlık\nmadde bir\nmadde iki\n\nOrtada";
  const blocks = reflowModule.readerParagraphBlocks(content, 0, content.length, {
    paragraphs: [
      paragraph(0, 6, { style: "heading", alignment: "center" }),
      paragraph(7, 16, { list: "number" }),
      paragraph(17, 26, { list: "number" }),
      paragraph(28, 34, { alignment: "center", indent: 2 }),
    ],
  });
  sameJson(
    blocks.map((block) => [content.slice(block.start, block.end), block.format?.style ?? null, block.marker]),
    [["Başlık", "heading", ""], ["madde bir", "paragraph", "1."], ["madde iki", "paragraph", "2."], ["", null, ""], ["Ortada", "paragraph", ""]],
  );
  sameJson(reflowModule.readerParagraphBoxStyle(blocks[0].format), { fontWeight: 800, textAlign: "center" });
  sameJson(reflowModule.readerParagraphBoxStyle(blocks[4].format), { marginInlineStart: "40px", textAlign: "center" });
});

test("a page that starts mid-paragraph shows no second list marker and adds no trailing empty line", () => {
  const content = "uzun madde metni\nson";
  const blocks = reflowModule.readerParagraphBlocks(content, 5, 17, {
    paragraphs: [paragraph(0, 16, { list: "bullet" })],
  });
  sameJson(blocks.map((block) => [content.slice(block.start, block.end), block.marker]), [["madde metni", ""]]);
});

test("reader page renders paragraph blocks and resolves selections to source offsets", () => {
  const viewport = source("src/features/reading/components/PublishedManuscriptViewport.tsx");
  const css = source("src/features/reading/components/PublishedManuscriptViewport.module.css");
  assert.ok(viewport.includes("readerParagraphBlocks("), "paragraph blocks are rendered");
  assert.ok(viewport.includes("readerParagraphBoxStyle(block.format)"), "paragraph box style is applied");
  assert.ok(viewport.includes("formatting: currentFormatting"), "reflow measures formatted lines");
  assert.ok(viewport.includes("data-source-start"), "segments expose their source offsets");
  assert.ok(viewport.includes("sourceOffsetWithin("), "selections resolve through source offsets");
  assert.ok(css.includes(".pageLine"), "line block styling");
  assert.ok(css.includes(".listMarker"), "list marker styling");
});

const preferencesModule = loadModule("src/features/reading/reader-preferences.ts");

test("reader preferences default to book typesetting and survive bad storage", () => {
  const { parseReaderPreferences, readerFontSizePx, readerLineHeightRatio, DEFAULT_READER_PREFERENCES } = preferencesModule;
  sameJson(DEFAULT_READER_PREFERENCES, { fontSizeStep: 1, theme: "light", typeface: "book" });
  sameJson(parseReaderPreferences("{bozuk"), DEFAULT_READER_PREFERENCES);
  sameJson(parseReaderPreferences('{"fontSizeStep":99,"theme":"mor","typeface":"author"}'), { fontSizeStep: 1, theme: "light", typeface: "author" });
  assert.equal(readerFontSizePx({ fontSizeStep: 0 }), 14.67);
  assert.equal(readerLineHeightRatio({ typeface: "book" }), 1.45);
  assert.equal(readerLineHeightRatio({ typeface: "author" }), 1.15);
});

test("reader exposes size, theme and typeface settings, phone-sized sheets and swipe", () => {
  const viewport = source("src/features/reading/components/PublishedManuscriptViewport.tsx");
  const css = source("src/features/reading/components/PublishedManuscriptViewport.module.css");
  for (const label of ["Okuma ayarları", "Yazarın sayfası", "Yazıyı büyüt", "Yazıyı küçült", "Sepya", "Karanlık"]) {
    assert.ok(viewport.includes(label), `reader settings label ${label}`);
  }
  assert.ok(viewport.includes("AUTHOR_PAGE_PREFERENCES"), "author preview keeps the author's page");
  assert.ok(viewport.includes("setNarrowPaper"), "phones lay out a screen-sized sheet");
  assert.ok(viewport.includes("onTouchEnd={handleSwipeEnd}"), "swipe turns pages");
  assert.ok(viewport.includes("lineHeight: bodyLineHeight,"), "reflow measures the chosen line height");
  assert.ok(css.includes('.shell[data-reader-theme="dark"]'), "dark page theme");
  assert.ok(css.includes('.shell[data-reader-theme="sepia"]'), "sepia page theme");
});

test("reader keeps a book's place, folio and page numbering consistent", () => {
  const viewport = source("src/features/reading/components/PublishedManuscriptViewport.tsx");
  const showcase = source("src/features/showcase/components/BookShowcase.tsx");
  const cover = source("src/app/oku/[slug]/kapak/page.tsx");
  const tools = source("src/features/reading/components/PublishedBookToolsContinuity.tsx");
  assert.ok(viewport.includes('LAST_POSITION_STORAGE_PREFIX = "ilkoku:reader-last-position:v1:"'), "last place is remembered per book");
  assert.ok(viewport.includes("readingOffsetRef"), "re-pagination keeps the reading place");
  assert.ok(viewport.includes("Kitap s. {currentPublishedPage}"), "status shows the contents-page numbering");
  assert.ok(!viewport.includes("(bölüm)`"), "old section-only status label is gone");
  assert.ok(showcase.includes("publishedPageRanges"), "book page lists real published page ranges");
  assert.ok(cover.includes('title: "Kitap Kapağı | İlkOku"'), "cover tab has its own title");
  assert.ok(!cover.includes("Numarasız ön kapak"), "cover toolbar avoids technical wording");
  assert.ok(tools.includes("window.innerHeight - 170"), "tools box starts below the book toolbar");
});

test("reader hides the current text until its own pagination is measured", () => {
  const viewport = source("src/features/reading/components/PublishedManuscriptViewport.tsx");
  assert.ok(viewport.includes("setSettledPaginationKey(paginationKey)"), "measurement marks the layout settled");
  assert.ok(viewport.includes('visibility: inCurrentItem && awaitingReaderLayout ? "hidden" : undefined'), "clipped author pages are not flashed");
  assert.ok(viewport.includes("}, 2000);"), "text is revealed even if measuring cannot run");
});
