import type { Metadata } from "next";
import { cache } from "react";

import { GlobalBestsellerView } from "@/features/book-index/public/GlobalBestsellerView";
import {
  getGlobalBestsellerReadModel,
  hasGlobalBestsellerContent,
} from "@/lib/book-index/global-public-read-model";
import { createPublicPageMetadata } from "@/lib/public-page-metadata";

const canonical = "/en-cok-satanlar/dunya";
const description =
  "Amazon ABD ve UK, IBS İtalya, Rakuten Books Japonya, Kyobo Güney Kore ve Readings Avustralya çok satan listelerini ilgili kitap satış kanallarının kendi sıralamalarıyla inceleyin.";

export const revalidate = 300;

// Share the exact request-scoped read model between metadata and page rendering.
const loadGlobalBestsellerModel = cache(() => getGlobalBestsellerReadModel(100));

export async function generateMetadata(): Promise<Metadata> {
  const model = await loadGlobalBestsellerModel();

  return createPublicPageMetadata({
    title: `Dünyada Çok Satan Kitaplar ${new Date().getFullYear()} | İlkOku`,
    description,
    canonical,
    image: "/en-cok-satanlar/opengraph-image",
    noIndex: !hasGlobalBestsellerContent(model),
  });
}

export default async function GlobalBestsellersPage() {
  const model = await loadGlobalBestsellerModel();

  return <GlobalBestsellerView model={model} />;
}
