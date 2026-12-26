import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/structured-data";
import { getPublicPages } from "@/server/site/public-pages";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.NEXT_PUBLIC_NOINDEX === "1") return [];
  return (await getPublicPages()).map(({ path, updatedAt }) => ({ url: absoluteUrl(path), lastModified: updatedAt }));
}
