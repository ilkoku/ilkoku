import type { ContentRating, WorkFilters } from "./types";

export type SearchParams = Record<string, string | string[] | undefined>;

export const ratings: Record<ContentRating, { label: string; short: string }> = {
  unrated: { label: "Henüz sınıflandırılmadı", short: "Sınıflandırılmadı" },
  all_ages: { label: "Tüm yaşlar", short: "Tüm yaşlar" },
  teen_13: { label: "13 yaş ve üzeri", short: "13+" },
  young_adult_16: { label: "16 yaş ve üzeri", short: "16+" },
  adult_18: { label: "18 yaş ve üzeri", short: "18+" },
};

/** Herkese açık listelerde süzülebilen hitap yaşları. */
export const openRatings = (Object.keys(ratings) as ContentRating[]).filter((rating) => rating !== "adult_18");

export function textParam(value: string | string[] | undefined, maxLength = 100): string | undefined {
  const text = Array.isArray(value) ? value[0] : value;
  return text?.trim().slice(0, maxLength) || undefined;
}

export function pageParam(value: string | string[] | undefined): number {
  const page = Number.parseInt(textParam(value) ?? "", 10);
  return page > 0 ? page : 1;
}

/** Adres çubuğundaki süzgeçleri okur; tanımadığı değerleri yok sayar. */
export function readFilters(query: SearchParams, sort?: WorkFilters["sort"]): WorkFilters {
  const rating = textParam(query.hitap);
  return {
    search: textParam(query.arama),
    genre: textParam(query.tur, 120),
    rating: openRatings.find((open) => open === rating),
    sort: sort ?? (query.siralama === "updated" ? "updated" : "newest"),
  };
}

/** Süzgeçleri ve sayfayı yeniden adrese çevirir; varsayılan değerler yazılmaz. */
export function filterHref(path: string, filters: WorkFilters, page = 1, keepSort = false): string {
  const query = new URLSearchParams();
  if (filters.search) query.set("arama", filters.search);
  if (filters.genre) query.set("tur", filters.genre);
  if (filters.rating) query.set("hitap", filters.rating);
  if (keepSort && filters.sort !== "newest") query.set("siralama", filters.sort);
  if (page > 1) query.set("sayfa", String(page));
  return query.size > 0 ? `${path}?${query}` : path;
}
