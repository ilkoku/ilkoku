import { CollectionPage } from "@/components/publisher/CollectionPage";
import { likesPage as page } from "@/content/publisher";
import type { SearchParams } from "@/lib/catalog/query";

export const metadata = { title: page.work.seoTitle };

const shelves = {
  work: { page: page.work, kind: "work-like" },
  author: { page: page.author, kind: "author-like" },
} as const;

export default async function PublisherLikesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <CollectionPage shelves={shelves} query={await searchParams} />;
}
