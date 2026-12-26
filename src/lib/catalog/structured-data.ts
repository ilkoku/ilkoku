import { absoluteUrl } from "@/lib/structured-data";

type Listed = { title: string; slug: string };

export const listItems = (items: readonly { name: string; path: string }[]) => ({
  "@type": "ItemList",
  numberOfItems: items.length,
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    url: absoluteUrl(item.path),
  })),
});

/** Bir dizin sayfasını ve listelediği eserleri arama motorlarına anlatır. */
export function collectionPage(page: { name: string; description?: string; path: string }, works: readonly Listed[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: page.name,
    description: page.description,
    url: absoluteUrl(page.path),
    inLanguage: "tr-TR",
    mainEntity: listItems(works.map((work) => ({ name: work.title, path: `/kitap/${work.slug}` }))),
  };
}
