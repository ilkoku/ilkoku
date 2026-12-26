import { Schema, type Mark, type Node } from "prosemirror-model";

import { plainFormatting, runsBetween, type Formatting } from "@/lib/reading/manuscript";

/*
 * Yazı ekranının belgesi. Kayıtta metin düz yazıdır (her satır bir paragraf), biçim ayrı durur;
 * ekranda ikisi tek belgede birleşir, kaydederken yeniden ayrılır.
 */
export type ParagraphFormat = Omit<Formatting["paragraphs"][number], "start" | "end">;
export type TextMark = Formatting["marks"][number]["type"];

export const plainParagraph: ParagraphFormat = {
  style: "paragraph",
  alignment: "left",
  list: "none",
  indent: 0,
  firstLine: false,
};

/** Yazar boyut seçmediğinde geçerli olan; okuma ekranı boyutları buna oranlar. */
export const normalSize = 16;
export const sizeLimits = { min: 12, max: 36 };

const readParagraph = (element: HTMLElement): ParagraphFormat => {
  const { style, alignment, list, indent, firstLine } = element.dataset;
  return {
    style: (style as ParagraphFormat["style"]) ?? plainParagraph.style,
    alignment: (alignment as ParagraphFormat["alignment"]) ?? plainParagraph.alignment,
    list: (list as ParagraphFormat["list"]) ?? plainParagraph.list,
    indent: Number(indent ?? 0),
    firstLine: firstLine === "true",
  };
};

export const schema = new Schema({
  nodes: {
    doc: { content: "paragraph+" },
    paragraph: {
      content: "text*",
      attrs: {
        style: { default: plainParagraph.style },
        alignment: { default: plainParagraph.alignment },
        list: { default: plainParagraph.list },
        indent: { default: plainParagraph.indent },
        firstLine: { default: plainParagraph.firstLine },
      },
      parseDOM: [{ tag: "p", getAttrs: readParagraph }],
      toDOM: ({ attrs }) => [
        "p",
        {
          "data-style": attrs.style,
          "data-alignment": attrs.alignment,
          "data-list": attrs.list,
          "data-indent": attrs.indent,
          "data-first-line": attrs.firstLine,
          style: `--indent: ${attrs.indent}`,
        },
        0,
      ],
    },
    text: {},
  },
  marks: {
    bold: { parseDOM: [{ tag: "strong" }], toDOM: () => ["strong", 0] },
    italic: { parseDOM: [{ tag: "em" }], toDOM: () => ["em", 0] },
    underline: { parseDOM: [{ tag: "u" }], toDOM: () => ["u", 0] },
    size: {
      attrs: { size: {} },
      parseDOM: [{ tag: "span[data-size]", getAttrs: (element) => ({ size: Number(element.dataset.size) }) }],
      toDOM: ({ attrs }) => [
        "span",
        { "data-size": attrs.size, style: `font-size: ${attrs.size / normalSize}em` },
        0,
      ],
    },
  },
});

const textMarks: TextMark[] = ["bold", "italic", "underline"];

export function toDocument(content: string, saved: Formatting | null): Node {
  const formatting = saved?.contentLength === content.length ? saved : plainFormatting;
  const formats = new Map(formatting.paragraphs.map((paragraph) => [paragraph.start, paragraph]));

  let start = 0;
  const paragraphs = content.split("\n").map((line) => {
    const end = start + line.length;
    const { style, alignment, list, indent, firstLine } = formats.get(start) ?? plainParagraph;
    const nodes = runsBetween(content, start, end, formatting).flatMap((run) => {
      if (!("text" in run)) return [];
      const marks = textMarks.filter((type) => run[type]).map((type) => schema.mark(type));
      if (run.size) marks.push(schema.mark("size", { size: run.size }));
      return [schema.text(run.text, marks)];
    });
    start = end + 1;
    return schema.node("paragraph", { style, alignment, list, indent, firstLine }, nodes);
  });
  return schema.node("doc", null, paragraphs);
}

/** Aynı biçimdeki komşu parçaları tek aralıkta toplar. */
class Ranges<Value extends object> {
  readonly list: (Value & { start: number; end: number })[] = [];
  constructor(private readonly isSame: (a: Value, b: Value) => boolean) {}

  add(value: Value, start: number, end: number) {
    const last = this.list.findLast((range) => this.isSame(range, value));
    if (last?.end === start) last.end = end;
    else this.list.push({ ...value, start, end });
  }
}

const isPlain = ({ style, alignment, list, indent, firstLine }: ParagraphFormat) =>
  style === "paragraph" && alignment === "left" && list === "none" && indent === 0 && !firstLine;

export const textOf = (document: Node) => document.textBetween(0, document.content.size, "\n");

export function fromDocument(document: Node): { content: string; formatting: Formatting } {
  const content = textOf(document);
  const marks = new Ranges<{ type: TextMark }>((a, b) => a.type === b.type);
  const fontSizes = new Ranges<{ size: number }>((a, b) => a.size === b.size);
  const paragraphs: Formatting["paragraphs"] = [];

  let start = 0;
  document.forEach((paragraph) => {
    const end = start + paragraph.content.size;
    const format = paragraph.attrs as ParagraphFormat;
    // Boş satırda yalnız liste işareti görünür; öteki biçimler saklanmaz.
    if (!isPlain(format) && (end > start || format.list !== "none")) paragraphs.push({ start, end, ...format });

    paragraph.forEach((node, offset) => {
      const from = start + offset;
      const to = from + node.nodeSize;
      node.marks.forEach((mark: Mark) => {
        if (mark.type.name === "size") fontSizes.add({ size: mark.attrs.size }, from, to);
        else marks.add({ type: mark.type.name as TextMark }, from, to);
      });
    });
    start = end + 1;
  });

  return {
    content,
    formatting: { version: 1, contentLength: content.length, marks: marks.list, fontSizes: fontSizes.list, paragraphs },
  };
}
