import type { Metadata } from "next";
import { cache } from "react";

import { NewReleasePublicView } from "@/features/book-index/public/NewReleasePublicView";
import { getTurkeyNewReleaseRows } from "@/lib/book-index/new-releases";
import { createPublicPageMetadata } from "@/lib/public-page-metadata";

const canonical = "/yeni-cikanlar";
const description =
  "Türkiye'deki kitap satış kanallarının kendi yeni çıkan ve yeni gelen listelerinde yer verdiği kitapları karşılaştırın.";

export const revalidate = 300;

// Keep metadata and the rendered table on the same request-scoped source snapshot.
const loadNewReleaseRows = cache(() => getTurkeyNewReleaseRows(500));

export async function generateMetadata(): Promise<Metadata> {
  const rows = await loadNewReleaseRows();

  return createPublicPageMetadata({
    title: "Yeni Çıkan Kitaplar | İlkOku Kitap Endeksi",
    description,
    canonical,
    image: "/en-cok-satanlar/opengraph-image",
    noIndex: rows.length === 0,
  });
}

export default async function NewReleasesPage() {
  const rows = await loadNewReleaseRows();

  return <NewReleasePublicView rows={rows} />;
}
