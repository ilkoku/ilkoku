import type { ReviewStatus } from "@/lib/reader/types";
import type { Completion } from "@/lib/writer/types";

/** Eserin hitap yaşı. 18+ eserler oturum ve onay ister, açık listelere hiç girmez. */
export type ContentRating = "unrated" | "all_ages" | "teen_13" | "young_adult_16" | "adult_18";

export type Chapter = {
  position: number;
  title: string;
  readingMinutes: number;
  pages: { start: number; end: number };
  /** Okumak için eserin erişim hakkı gerekir. */
  isPaid?: boolean;
};

/** Eser Pasaportu'nda görünen kayıt, sürüm ve bütünlük bilgisi. */
export type PassportRecord = {
  workId: string;
  /** Damga altyapısından önceki eserlerde boş. */
  stampCode?: string;
  /** İlk kanıt hâlâ ilk sürümle eşleşiyor mu? */
  verified?: boolean;
  stampedAt?: string;
  readerCount: number;
  favoriteCount: number;
  currentHash: string;
  versions: { scope: "work" | "chapter"; title: string; hash: string; createdAt: string }[];
  editors: { name: string; stage: 1 | 2; status: string }[];
  /** Yazar dışındakilere boş (null) gelir. */
  publishers: { name: string; status: string; submittedAt: string }[] | null;
  events: { label: string; createdAt: string }[];
};

type WorkSummary = {
  slug: string;
  title: string;
  subtitle?: string;
  description?: string;
  genre: string;
  rating: ContentRating;
  coverUrl?: string;
  publishedAt: string;
  updatedAt: string;
};

/** Açık listelerdeki kartların gösterdiği eser. */
export type ListedWork = WorkSummary & {
  chapterCount: number;
  author: { id: string; name: string; username?: string };
};

/** Eser sayfasının ve pasaportun gösterdiği ayrıntılı kayıt. */
export type PublicWork = WorkSummary & {
  review: ReviewStatus;
  contentWarnings: string[];
  language: "tr";
  /** Yazar söylemediyse boş. */
  completion: Completion | null;
  wordCount: number;
  pageCount: number;
  createdAt: string;
  author: { id: string; name: string };
  chapters: Chapter[];
  /** Son yorumlar. */
  comments: { author: string; text: string; createdAt: string }[];
  commentCount: number;
  passport: PassportRecord;
};

export type PublicAuthor = ListedWork["author"] & { works: ListedWork[] };

export type PublicGenre = { slug: string; label: string; count: number };

export type WorkSort = "newest" | "updated";

export type WorkFilters = {
  search?: string;
  genre?: string;
  rating?: ContentRating;
  sort: WorkSort;
};

export type WorkPage = {
  works: ListedWork[];
  total: number;
  page: number;
  pageCount: number;
  /** Süzgeçte gösterilecek, içinde gerçekten eser bulunan türler. */
  genres: string[];
};
