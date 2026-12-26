import { publisherPaths } from "@/content/publisher";
import { pageParam, textParam, type SearchParams } from "@/lib/catalog/query";

import type { ShareEntity } from "./types";

/** Paylaşım listesinin süzgeçleri, adresteki adlarıyla. */
export type ShareFilters = { arama?: string; tip?: "eser" | "yazar"; okunma?: "okunmamis"; sayfa: number };

export const shareKinds: Record<NonNullable<ShareFilters["tip"]>, ShareEntity> = { eser: "work", yazar: "author" };

export const readShareFilters = (query: SearchParams): ShareFilters => ({
  arama: textParam(query.arama, 160),
  tip: query.tip === "eser" || query.tip === "yazar" ? query.tip : undefined,
  okunma: query.okunma === "okunmamis" ? query.okunma : undefined,
  sayfa: pageParam(query.sayfa),
});

export function shareHref(filters: ShareFilters, page: number) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries({ ...filters, sayfa: page > 1 ? page : undefined })) {
    if (value) query.set(name, String(value));
  }
  return query.size > 0 ? `${publisherPaths.shared}?${query}` : publisherPaths.shared;
}
