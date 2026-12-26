import { isDesignField, isList, isObject, type TextValue } from "./text";

/** Kopyalanırsa sayfada çakışacak alanlar; bu alanları taşıyan öğelerin sayısı değişmez. */
const identityFields = ["icon", "id", "path", "role", "screen", "slug", "cover", "src", "pixel"];

export type ListRules = { samples: readonly TextValue[]; canAdd: boolean; canRemove: boolean };

/** Listeye öğe eklenebilir mi, eklenirse neye benzer? */
export function rulesOf(sample: TextValue | undefined, value: readonly TextValue[]): ListRules {
  const samples = isList(sample) && sample.length > 0 ? sample : value;
  const isFixed = samples.some((item) => isObject(item) && identityFields.some((field) => field in item));
  return { samples: distinct(samples), canAdd: !isFixed && samples.length > 0, canRemove: !isFixed && value.length > 1 };
}

const typeOf = (item: TextValue) =>
  isObject(item) ? [item.type, item.imageSide].filter((part) => typeof part === "string").join("-") : typeof item;

/** Her türden bir örnek. Aynı türün örnekleri arasında en çok alanı olan seçilir. */
function distinct(samples: readonly TextValue[]): TextValue[] {
  const best = new Map<string, TextValue>();
  const size = (item: TextValue | undefined) => (isObject(item) ? Object.keys(item).length : 0);
  for (const item of samples) {
    const type = typeOf(item);
    if (!best.has(type) || size(item) > size(best.get(type))) best.set(type, item);
  }
  return [...best.values()];
}

/** Örnekle aynı biçimde, yazıları boş yeni öğe. */
export function blankOf(sample: TextValue, key = ""): TextValue {
  if (isDesignField(key, sample)) return sample;
  if (typeof sample === "string") return "";
  if (isList(sample)) {
    // Tablo satırında hücre sayısı korunur; diğer listeler tek öğeyle başlar.
    const items =
      sample.every((item) => typeof item === "string") && (key === "rows" || key === "columns")
        ? sample
        : sample.slice(0, 1);
    return items.map((item) => blankOf(item, isList(item) ? "columns" : ""));
  }
  if (isObject(sample))
    return Object.fromEntries(Object.entries(sample).map(([name, value]) => [name, blankOf(value, name)]));
  return sample;
}

const titleKeys = ["title", "heading", "question", "label", "name", "quote", "eyebrow", "text"];

/** Kapalı kutunun üstünde içindekini tanıtan söz. */
export function titleOf(value: TextValue): string {
  if (typeof value === "string") return value;
  if (isList(value)) return value.length > 0 ? titleOf(value[0]) : "";
  if (!isObject(value)) return "";
  for (const key of titleKeys) {
    const title = value[key];
    if (typeof title === "string" && title) return title;
  }
  return "";
}

export const replaceAt = (list: readonly TextValue[], index: number, item: TextValue) =>
  list.map((current, position) => (position === index ? item : current));

export function moveItem(list: readonly TextValue[], from: number, to: number): TextValue[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
