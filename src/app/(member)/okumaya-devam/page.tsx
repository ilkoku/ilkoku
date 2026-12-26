import { ReaderWorksPage } from "@/components/reader/ReaderWorksPage";
import { continuePage as page } from "@/content/reader";
import type { SearchParams } from "@/lib/catalog/query";
import { readListFilters } from "@/lib/reader/filters";
import { requireReader } from "@/server/reader/access";

export const metadata = { title: page.seoTitle };

export default async function ContinueReadingPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { user, age } = await requireReader(page.path);
  const filters = readListFilters(await searchParams, page, age.canReadAdult);

  return <ReaderWorksPage page={page} shelf="continue" reader={{ id: user.id, ...age }} filters={filters} />;
}
