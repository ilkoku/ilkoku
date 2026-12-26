import { pageParam, textParam, type SearchParams } from "@/lib/catalog/query";

export type FilterField =
  | { type: "search"; label: string; placeholder: string }
  | { type: "choice"; label: string; all?: string; options: Record<string, string> }
  | { type: "date"; label: string };

export type FilterFields = Record<string, FilterField>;

/** Kayıtların tarih aralığı; `inDays` ile koşula çevrilir. */
export const dateRange = {
  baslangic: { type: "date", label: "Başlangıç" },
  bitis: { type: "date", label: "Bitiş" },
} as const satisfies FilterFields;

type ValueOf<Field> = Field extends { type: "choice"; options: infer Options } ? Extract<keyof Options, string> : string;

/** Adresten okunan süzgeçler; tanınmayan değer yok sayılır. */
export type FilterValues<Fields extends FilterFields> = { [Name in keyof Fields]?: ValueOf<Fields[Name]> };

const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export function readFilterValues<Fields extends FilterFields>(fields: Fields, query: SearchParams) {
  const values = Object.entries(fields).flatMap(([name, field]) => {
    const value = textParam(query[name], 160);
    if (!value) return [];
    if (field.type === "choice" && !Object.hasOwn(field.options, value)) return [];
    return field.type === "date" && !isDay(value) ? [] : [[name, value]];
  });
  return { values: Object.fromEntries(values) as FilterValues<Fields>, page: pageParam(query.sayfa) };
}

export function filterHref(path: string, values: Record<string, string | undefined>, page = 1) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries({ ...values, sayfa: page > 1 ? String(page) : undefined })) {
    if (value) query.set(name, value);
  }
  return query.size > 0 ? `${path}?${query}` : path;
}

export type AdminPage<Row> = { rows: Row[]; total: number; page: number; pageCount: number; pageSize: number };
