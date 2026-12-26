import type { ContentRating } from "@/lib/catalog/types";
import type { Formatting } from "@/lib/reading/manuscript";
import type { ContentWarning } from "@/lib/work-content";

import type { ItemKind } from "./sections";

export type WorkStatus = "draft" | "in_review" | "published" | "archived";
/** Yazarın okura söylediği yazım durumu. */
export type Completion = "ongoing" | "completed";
export type ReviewStatus =
  | "not_requested"
  | "requested"
  | "in_progress"
  | "awaiting_second_editor"
  | "second_in_progress"
  | "completed";

/** Yazarın kendi listelerindeki eseri. */
export type WriterWork = {
  id: string;
  slug: string;
  title: string;
  genre: string | null;
  rating: ContentRating;
  status: WorkStatus;
  /** Yayımlanmış ama pasife alınmış; okurlar göremez. */
  isHidden: boolean;
  review: ReviewStatus;
  coverUrl: string | null;
  chapterCount: number;
  /** Yayınlanan kitabın sayfa sayısı; hiç yayınlanmadıysa boş. */
  pageCount: number | null;
  words: number;
  /** Son dokunulan bölüm. */
  latestChapter: string | null;
  /** O bölümün kaldığı yer. */
  lastLines: string;
  createdAt: string;
  updatedAt: string;
};

/** Kitap yapısındaki bir satır: bölüm ya da özel sayfa. */
export type OutlineItem = {
  id: string;
  kind: ItemKind;
  title: string;
  words: number;
  /** Metnini yazar değil site hazırlar (içindekiler). */
  isAutomatic: boolean;
  /** Sayfada doldurulmamış şablon yazısı ("[Ad Soyad]") kaldı mı? */
  hasTemplate: boolean;
};

export type TrashedItem = OutlineItem & { trashedAt: string };
export type Outline = { items: OutlineItem[]; trash: TrashedItem[] };

/** Bir sayfanın yazı ekranına gelen metni. */
export type ItemText = OutlineItem & {
  content: string;
  formatting: Formatting | null;
  updatedAt: string;
  /** Kayıtlı metnin özeti; ekrandaki metnin hangi sürümden yazıldığını gösterir. */
  version: string;
};

/** Kaydın sonucu. Metin ekran açıldıktan sonra başka yerde değiştiyse kayıt yapılmaz. */
export type SavedText = { isStale: false; at: string; version: string } | { isStale: true };

export type Classification = { rating: ContentRating; warnings: ContentWarning[]; confirmed: boolean };

/** Düğme işlemlerinin sonucu: ya veri ya da yazara gösterilecek hata. */
export type Outcome<Value> = { ok: true; value: Value } | { ok: false; message: string; field?: string };
