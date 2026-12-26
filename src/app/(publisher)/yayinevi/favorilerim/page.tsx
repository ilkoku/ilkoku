import { CollectionPage } from "@/components/publisher/CollectionPage";
import { favoritesPage as page } from "@/content/publisher";
import type { SearchParams } from "@/lib/catalog/query";

export const metadata = { title: page.work.seoTitle };

const shelves = {
  work: { page: page.work, kind: "work-favorite" },
  author: { page: page.author, kind: "author-favorite" },
} as const;

export default async function PublisherFavoritesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <CollectionPage shelves={shelves} query={await searchParams} />;
}
