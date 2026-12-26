import { z } from "zod";

/** Seçilen metne konan işaretler. */
export const textMarks = ["highlight", "underline", "note"] as const;
/** Metnin tek bir noktasına konan işaretler. */
export const pointMarks = ["pin", "reading_position"] as const;

export type MarkType = (typeof textMarks)[number] | (typeof pointMarks)[number];
export type Range = { start: number; end: number };

/** Okurun kendisi için koyduğu işaret. Yazar metni değiştirdiyse yeri bulunamayabilir. */
export type Mark = { id: string; type: MarkType; place: Range | null; text: string; note: string | null };

export const noteLimit = 1200;
export const selectionLimit = 8000;

export const newMarkSchema = z.object({
  type: z.enum([...textMarks, ...pointMarks]),
  start: z.int().min(0),
  end: z.int().min(0),
  note: z.string().trim().min(1).max(noteLimit).nullable(),
});
export type NewMark = z.infer<typeof newMarkSchema>;

const isIn = <Type extends string>(types: readonly Type[], type: string): type is Type =>
  types.some((other) => other === type);
export const isTextMark = (type: string) => isIn(textMarks, type);
export const isPointMark = (type: string) => isIn(pointMarks, type);

export type Segment = { text: string; marks: Mark[]; points: Mark[] };

/** Metin parçasını, işaretlerin başladığı ve bittiği yerlerden böler. */
export function segmentsOf(text: string, start: number, marks: readonly Mark[]): Segment[] {
  const end = start + text.length;
  const touching = marks.filter(({ place }) => place && place.start < end && place.end >= start);
  if (touching.length === 0) return [{ text, marks: [], points: [] }];

  const edges = touching.flatMap(({ place }) => (place ? [place.start, place.end] : []));
  const cuts = [...new Set([start, ...edges.filter((edge) => edge > start && edge < end), end])].sort((a, b) => a - b);
  return cuts.slice(0, -1).map((from, index) => ({
    text: text.slice(from - start, cuts[index + 1] - start),
    marks: touching.filter(({ type, place }) => isTextMark(type) && place && place.start <= from && place.end > from),
    points: touching.filter(({ type, place }) => isPointMark(type) && place?.start === from),
  }));
}
