import type { ContentRating } from "@/lib/catalog";
import type { ReviewStatus } from "@/lib/reader/types";

export type ReviewStage = "first" | "second";

/** Editör listelerindeki eser. */
export type EditorWork = {
  id: string;
  slug: string;
  title: string;
  genre: string | null;
  rating: ContentRating;
  language: string;
  coverUrl: string | null;
  author: { name: string; username: string | null };
  review: ReviewStatus;
  /** İlk incelemeyi bu editör mü yürütüyor? */
  isMine: boolean;
  isFavorite: boolean;
  chapterCount: number;
  readerCount: number;
  favoriteCount: number;
  commentCount: number;
  saleLabel: string;
  publishedAt: string;
};

export type WordedWork = EditorWork & { words: number };

export type EditorOption = { id: string; name: string };

/** İkinci editörün nasıl bulunacağı. */
export type SecondEditorChoice =
  | { mode: "pool" }
  | { mode: "specific"; editorId: string }
  | { mode: "external"; email: string };

export type ReviewReport = { title: string; content: string; category: string; isImportant: boolean };
export type ReviewDraft = ReviewReport & { updatedAt: string };

export type ReviewView = "first" | "second" | "completed";

/** İncelemelerim listesindeki satır. */
export type ReviewRow = {
  id: string;
  slug: string;
  title: string;
  author: string;
  words: number;
  chapterCount: number;
  status: ReviewStatus;
  completedAt: string | null;
  /** İnceleme ekranının açılacağı bölüm; sıra bu editörde değilse boş. */
  reviewPath: string | null;
  isPublished: boolean;
  /** Görev bu editörde sürüyor mu? */
  canRelease: boolean;
  /** İkinci editör hâlâ aranıyorsa seçilen yol. */
  waiting: { email: string | null } | null;
  report: { title: string; content: string } | null;
};

export type PublisherReport = { title: string; category: string; content: string };

export type PublisherRequest = {
  id: string;
  status: "waiting" | "in_progress" | "completed" | "cancelled";
  note: string;
  publisher: string;
  requester: string;
  createdAt: string;
  isCompensated: boolean;
  work: { slug: string; title: string; author: string };
  review: PublisherReport | null;
};
