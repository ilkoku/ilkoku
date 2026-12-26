import { WorkCard } from "@/components/editor/WorkCard";
import cards from "@/components/editor/work-card.module.css";
import { FilterDesk } from "@/components/reader/FilterDesk";
import { ListResults } from "@/components/reader/ListResults";
import { WriterHero } from "@/components/writer/WriterHero";
import { editorFavoritesPage as page } from "@/content/editor";
import type { SearchParams } from "@/lib/catalog/query";
import { listHref, readListFilters } from "@/lib/reader/filters";
import { requireEditor } from "@/server/editor/access";
import { findClaimable } from "@/server/editor/pool";
import { getFavorites } from "@/server/editor/works";
import { pageSize } from "@/server/reader/works";

export const metadata = { title: page.seoTitle };

export default async function EditorFavoritesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { user, age } = await requireEditor(page.path);
  const filters = readListFilters(await searchParams, page, age.canReadAdult);
  const results = await getFavorites({ id: user.id, ...age }, filters);
  const claimable = await findClaimable(user.id, results.items);

  return (
    <>
      <WriterHero eyebrow={page.eyebrow} title={page.title} text={page.text} isPlain />
      <FilterDesk page={page} filters={filters} canReadAdult={age.canReadAdult} />
      <ListResults page={page} filters={filters} results={results} pageSize={pageSize}>
        <ul className={cards.cards}>
          {results.items.map((work) => (
            <li key={work.id}>
              <WorkCard work={work} returnPath={listHref(page, filters)} canClaim={claimable.has(work.id)} />
            </li>
          ))}
        </ul>
      </ListResults>
    </>
  );
}
