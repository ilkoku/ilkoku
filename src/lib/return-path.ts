import { siteUrl } from "@/lib/brand";

const maxLength = 1500;

/**
 * Yalnız bu sitenin içindeki bir yolu çözer. "//baska.site" ya da "/\baska.site" gibi
 * tarayıcının başka siteye çevirebileceği yazımlarda boş döner.
 */
function parseInternalPath(value: unknown): URL | null {
  if (typeof value !== "string" || value.length > maxLength || !/^\/(?!\/)[^\\\p{Cc}]*$/u.test(value)) return null;

  const url = URL.parse(value, siteUrl);
  return url && url.origin === new URL(siteUrl).origin && !url.pathname.startsWith("//") ? url : null;
}

const pathOf = (url: URL) => `${url.pathname}${url.search}${url.hash}`;

/**
 * "Geldiğin sayfaya dön" bağlantısının hedefi. İç içe geçmiş `from` değerlerini atar;
 * adres her adımda uzamaz.
 */
export function safeReturnPath(value: string | string[] | undefined, fallback: string): string {
  const url = parseInternalPath(value);
  if (!url) return fallback;

  url.searchParams.delete("from");
  return pathOf(url);
}

export const withReturnPath = (path: string, returnPath: string) =>
  `${path}?from=${encodeURIComponent(returnPath)}`;

/** Kitap sayfasının adresi; okurun geldiği liste korunur, kendi kendine dönen bir ok oluşmaz. */
export function bookPagePath(slug: string, returnPath: string): string {
  const path = `/kitap/${slug}`;
  return returnPath.split("?")[0] === path ? path : withReturnPath(path, returnPath);
}

/** Girişten sonra gidilecek sayfa. */
export function safeNextPath(value: unknown, fallback: string): string {
  const url = parseInternalPath(value);
  return url ? pathOf(url) : fallback;
}
