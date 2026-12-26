import type { ContentRating } from "@/lib/catalog";
import { pageParam, ratings, textParam, type SearchParams } from "@/lib/catalog/query";

import type { ReviewStatus } from "./types";

export const reviewLabels: Record<ReviewStatus, string> = {
  not_requested: "Henüz incelenmedi",
  requested: "İnceleme talep edildi",
  in_progress: "İlk editörde",
  awaiting_second_editor: "İkinci editör bekleniyor",
  second_in_progress: "İkinci editörde",
  completed: "İncelendi",
};

/** Filtre masasındaki alanlar; her liste kendi alanlarını seçer. */
export type FilterField = "search" | "genre" | "rating" | "review" | "language" | "length" | "city";

const readerFields: readonly FilterField[] = ["search", "genre", "rating", "review"];
export const fieldsOf = ({ fields = readerFields }: ListAddress) => fields;

export const languageLabels = { tr: "Türkçe", en: "İngilizce", de: "Almanca", fr: "Fransızca" };
export const languageName = (code: string) => (languageLabels as Record<string, string>)[code] ?? code;
export const lengthLabels = { short: "30.000 altı", medium: "30.000 – 80.000", long: "80.000 üzeri" };

export type WorkLanguage = keyof typeof languageLabels;
export type WorkLength = keyof typeof lengthLabels;

export function lengthOf(words: number): WorkLength {
  if (words < 30_000) return "short";
  return words <= 80_000 ? "medium" : "long";
}

export type SortOption = { value: string; label: string };

export type ListFilters = {
  search?: string;
  genre?: string;
  rating?: ContentRating;
  review?: ReviewStatus;
  language?: WorkLanguage;
  length?: WorkLength;
  city?: string;
  sort: string;
  page: number;
};

/** Bir listenin adresi, sıralamaları (ilki varsayılan), süzgeçleri ve sabit adres değerleri. */
export type ListAddress = {
  path: string;
  sorts: readonly SortOption[];
  /** Yoksa okur listelerinin süzgeçleri. */
  fields?: readonly FilterField[];
  fixed?: Record<string, string>;
};

export const allowedRatings = (adult: boolean) =>
  (Object.keys(ratings) as ContentRating[]).filter((rating) => adult || rating !== "adult_18");

const oneOf = <Value extends string>(value: string | undefined, options: readonly Value[]) =>
  options.find((option) => option === value);

const keysOf = <Key extends string>(labels: Record<Key, string>) => Object.keys(labels) as Key[];

export function readListFilters(query: SearchParams, address: ListAddress, adult: boolean): ListFilters {
  const fields = fieldsOf(address);
  const read = (field: FilterField, name: string, maxLength?: number) =>
    fields.includes(field) ? textParam(query[name], maxLength) : undefined;

  return {
    search: read("search", "arama", 220),
    genre: read("genre", "tur", 120),
    rating: oneOf(read("rating", "hitapYasi"), allowedRatings(adult)),
    review: oneOf(read("review", "editor"), keysOf(reviewLabels)),
    language: oneOf(read("language", "dil"), keysOf(languageLabels)),
    length: oneOf(read("length", "kelime"), keysOf(lengthLabels)),
    city: read("city", "sehir", 120),
    sort: oneOf(textParam(query.siralama), address.sorts.map(({ value }) => value)) ?? address.sorts[0].value,
    page: pageParam(query.sayfa),
  };
}

export function listHref({ path, sorts, fixed }: ListAddress, filters: ListFilters): string {
  const query = new URLSearchParams(fixed);
  if (filters.search) query.set("arama", filters.search);
  if (filters.genre) query.set("tur", filters.genre);
  if (filters.rating) query.set("hitapYasi", filters.rating);
  if (filters.review) query.set("editor", filters.review);
  if (filters.language) query.set("dil", filters.language);
  if (filters.length) query.set("kelime", filters.length);
  if (filters.city) query.set("sehir", filters.city);
  if (filters.sort !== sorts[0].value) query.set("siralama", filters.sort);
  if (filters.page > 1) query.set("sayfa", String(filters.page));
  return query.size > 0 ? `${path}?${query}` : path;
}

/** Açık süzgeçler; her biri kendisini kaldıran adresle birlikte. */
export function activeFilters(address: ListAddress, filters: ListFilters) {
  const { search, genre, rating, review, language, length, city, sort } = filters;
  const without = (change: Partial<ListFilters>) => listHref(address, { ...filters, ...change, page: 1 });
  const [defaultSort, ...otherSorts] = address.sorts;
  const chosenSort = otherSorts.find(({ value }) => value === sort);

  return [
    search && { label: `Arama: ${search}`, href: without({ search: undefined }) },
    genre && { label: `Tür: ${genre}`, href: without({ genre: undefined }) },
    rating && { label: `Hitap: ${ratings[rating].short}`, href: without({ rating: undefined }) },
    review && { label: reviewLabels[review], href: without({ review: undefined }) },
    language && { label: `Dil: ${languageLabels[language]}`, href: without({ language: undefined }) },
    length && { label: `Kelime: ${lengthLabels[length]}`, href: without({ length: undefined }) },
    city && { label: `Şehir: ${city}`, href: without({ city: undefined }) },
    chosenSort && { label: `Sıralama: ${chosenSort.label}`, href: without({ sort: defaultSort.value }) },
  ].filter((filter) => typeof filter === "object");
}
