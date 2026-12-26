import { z } from "zod";

import type { Paragraph, Run } from "./book";

const range = { start: z.int().min(0), end: z.int().min(0) };

/** Yazı ekranının metinden ayrı sakladığı biçim: kalın, italik, boyut, hizalama, liste. */
export const formattingSchema = z.object({
  version: z.literal(1),
  contentLength: z.int(),
  marks: z.array(z.object({ ...range, type: z.enum(["bold", "italic", "underline"]) })).max(4096),
  fontSizes: z
    .array(z.object({ ...range, size: z.number().min(12).max(36) }))
    .max(4096)
    .default([]),
  paragraphs: z
    .array(
      z.object({
        ...range,
        style: z.enum(["paragraph", "heading", "subheading", "quote"]),
        alignment: z.enum(["left", "center", "right", "justify"]),
        list: z.enum(["none", "bullet", "number"]),
        indent: z.int().min(0).max(6),
        /** Yalnız ilk satırın içeriden başlaması. */
        firstLine: z.boolean().default(false),
      }),
    )
    .max(4096),
});

export type Formatting = z.infer<typeof formattingSchema>;

export const plainFormatting: Formatting = { version: 1, contentLength: 0, marks: [], fontSizes: [], paragraphs: [] };

/** Metindeki bir aralığı, biçimin ya da sayfanın değiştiği her yerden böler. */
export function runsBetween(
  content: string,
  start: number,
  end: number,
  { marks, fontSizes }: Formatting,
  pageStarts: Map<number, number> = new Map(),
) {
  const inside = (offset: number) => offset > start && offset < end;
  const cuts = [...marks, ...fontSizes].flatMap((mark) => [mark.start, mark.end]).concat([...pageStarts.keys()]);
  const points = [...new Set([start, ...cuts.filter(inside), end])].sort((a, b) => a - b);

  return points.flatMap((from, index): Run[] => {
    const to = points[index + 1];
    const page = pageStarts.get(from);
    const covers = (mark: { start: number; end: number }) => mark.start <= from && mark.end > from;
    const has = (type: string) => marks.some((mark) => mark.type === type && covers(mark)) || undefined;
    return [
      ...(page === undefined || from === end ? [] : [{ page }]),
      ...(to === undefined || to === from
        ? []
        : [
            {
              text: content.slice(from, to),
              bold: has("bold"),
              italic: has("italic"),
              underline: has("underline"),
              size: fontSizes.find(covers)?.size,
            },
          ]),
    ];
  });
}

/** Düz metni, biçimini ve sayfa sonlarını okuma ekranının dizeceği paragraflara çevirir. */
export function toParagraphs(
  content: string,
  rawFormatting: unknown,
  pages: { ends: number[]; first: number } | null,
): Paragraph[] {
  const parsed = formattingSchema.safeParse(rawFormatting);
  const formatting = parsed.success && parsed.data.contentLength === content.length ? parsed.data : plainFormatting;
  const pageStarts = new Map(pages?.ends.slice(0, -1).map((end, index) => [end, pages.first + index + 1]));
  const styles = new Map(formatting.paragraphs.map((paragraph) => [paragraph.start, paragraph]));

  const paragraphs: Paragraph[] = [];
  let start = 0;
  let number = 0;
  for (const line of content.split("\n")) {
    const end = start + line.length;
    const format = styles.get(start);
    number = format?.list === "number" ? number + 1 : 0;

    if (line.trim() === "") {
      const previous = paragraphs.at(-1);
      if (previous) previous.gap += 1;
      // Sayfa boş satırda bitiyorsa yeni sayfa bir sonraki paragrafla başlar.
      const page = pageStarts.get(start);
      if (page !== undefined) pageStarts.set(end + 1, page);
    } else {
      // Sayfa sonu satır sonundaki boşluğa denk gelmişse de bir sonraki paragrafa geçer.
      const page = pageStarts.get(end);
      if (page !== undefined) pageStarts.set(end + 1, page);
      paragraphs.push({
        start,
        runs: runsBetween(content, start, end, formatting, pageStarts),
        gap: 0,
        style: format && format.style !== "paragraph" ? format.style : undefined,
        align: format && format.alignment !== "justify" ? format.alignment : undefined,
        indent: format?.indent || undefined,
        firstLine: format?.firstLine || undefined,
        marker: format?.list === "bullet" ? "•" : number > 0 ? `${number}.` : undefined,
      });
    }
    start = end + 1;
  }
  return paragraphs;
}
