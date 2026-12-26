import type { SearchParams } from "@/lib/catalog/query";

export const sessionCookie = "ilkoku_session";
/** Yalnız "bu tarayıcıda bir üye var" der; menüyü buna göre göstermek için. */
export const memberCookie = "ilkoku_uye";

/** Yöneticinin seçtiği rol görünümü. */
export const roleViewCookie = "ilkoku_admin_role_view";

export const accountPath = "/hesabim";

/** Giriş ile kayıt arasında geçerken "sonraki" sayfayı kaybetmez. */
export const withNextPage = (path: string, next: SearchParams[string]) =>
  typeof next === "string" ? `${path}?sonraki=${encodeURIComponent(next)}` : path;
