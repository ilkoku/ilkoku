import { guides } from "@/lib/writing-school";

/** Yazarın seçebildiği türler, Yazarlık Okulu'nun kategorilerine göre. */
export const genreGroups = [...Map.groupBy(guides, ({ category }) => category)].map(([category, entries]) => ({
  category,
  genres: entries.map(({ label }) => label),
}));

export type GenreGroup = (typeof genreGroups)[number];

const genres = new Set<string>(genreGroups.flatMap((group) => group.genres));

export const isKnownGenre = (genre: string) => genres.has(genre);
