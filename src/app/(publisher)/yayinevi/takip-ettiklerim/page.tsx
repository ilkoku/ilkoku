import { Shelf } from "@/components/publisher/CollectionPage";
import { followingPage as page } from "@/content/publisher";
import type { SearchParams } from "@/lib/catalog/query";

export const metadata = { title: page.seoTitle };

export default async function FollowingPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <Shelf page={page} kind="author-follow" query={await searchParams} path={page.path} />;
}
