import type { ContentRating } from "@/lib/catalog";

export type ReviewStatus =
  | "not_requested"
  | "requested"
  | "in_progress"
  | "awaiting_second_editor"
  | "second_in_progress"
  | "completed";

export type ReadingState = {
  percent: number;
  completed: boolean;
  chapter: { position: number; title: string };
  lastReadAt: string;
  completedAt: string | null;
};

/** Üye sayfalarında bir eserin, okurun kendi durumuyla birlikte görünen özeti. */
export type MemberWork = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  genre: string | null;
  rating: ContentRating;
  coverUrl: string | null;
  author: { name: string; username: string | null };
  review: ReviewStatus;
  chapterCount: number;
  readerCount: number;
  favoriteCount: number;
  commentCount: number;
  sale: { label: string; detail: string; isFree: boolean };
  isFavorite: boolean;
  /** Hiç açılmadıysa boş. */
  reading: ReadingState | null;
  /** Okunabilecek açık bölüm yoksa boş. */
  readingPath: string | null;
  /** Ücretli eserde okurun erişim hakkı yoksa doğru. */
  locked: boolean;
  publishedAt: string;
  updatedAt: string;
};

export type MemberAuthor = {
  /** Herkese açık yazar numarası. */
  id: string;
  accountId: string;
  name: string;
  username: string | null;
  bio: string | null;
  city: string | null;
  /** Editörlerin bu yazara teslim ettiği rapor sayısı. */
  reportCount: number;
  isFavorite: boolean;
  matchCount: number;
  metrics: { works: number; readers: number; favorites: number; comments: number };
  latestWork: { slug: string; title: string; genre: string | null; rating: ContentRating; review: ReviewStatus };
  genres: string[];
};

export type Page<Item> = { items: Item[]; total: number; page: number; pageCount: number };
