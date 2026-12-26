import { absoluteUrl, breadcrumbs, website } from "@/lib/structured-data";
import type { Crumb } from "@/lib/structured-data";

import type { Book } from "./types";

type IndexPage = { name: string; description: string; path: string; observedAt: string | null };

/** Endeks sayfasını, ana listesini ve sayfa yolunu arama motorlarına anlatır. */
export function indexPageData(page: IndexPage, list: object, crumbs: readonly Crumb[]) {
  const listId = `${absoluteUrl(page.path)}#liste`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: page.name,
      description: page.description,
      url: absoluteUrl(page.path),
      image: absoluteUrl(indexImagePath),
      inLanguage: "tr-TR",
      dateModified: page.observedAt ?? undefined,
      isPartOf: website,
      mainEntity: { "@id": listId },
    },
    { "@context": "https://schema.org", "@type": "ItemList", "@id": listId, ...list },
    breadcrumbs(crumbs),
  ];
}

export const indexImagePath = "/en-cok-satanlar/opengraph-image";

/** `rank` verilmeyen listelerde kitabın dizideki yeri kullanılır. */
export const bookList = (name: string, books: readonly (Book & { rank?: number })[]) => ({
  name,
  numberOfItems: books.length,
  itemListOrder: "https://schema.org/ItemListOrderAscending",
  itemListElement: books.map((book, index) => ({
    "@type": "ListItem",
    position: book.rank ?? index + 1,
    item: {
      "@type": "Book",
      name: book.title,
      ...(book.author ? { author: { "@type": "Person", name: book.author } } : {}),
    },
  })),
});
