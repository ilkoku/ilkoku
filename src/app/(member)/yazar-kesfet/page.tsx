import { AuthorCard } from "@/components/reader/AuthorCard";
import cards from "@/components/reader/author-card.module.css";
import { FilterDesk } from "@/components/reader/FilterDesk";
import { ListHero } from "@/components/reader/ListHero";
import { ListResults } from "@/components/reader/ListResults";
import { authorLinks, authorsPage as page } from "@/content/reader";
import type { SearchParams } from "@/lib/catalog/query";
import { activeFilters, listHref, readListFilters } from "@/lib/reader/filters";
import { requireReader } from "@/server/reader/access";
import { countFavoriteAuthors, getAuthors, withMetrics } from "@/server/reader/authors";
import { pageSize, paginate } from "@/server/reader/works";

export const metadata = { title: page.seoTitle };

export default async function DiscoverAuthorsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { user } = await requireReader(page.path);
  const filters = readListFilters(await searchParams, page, false);
  const [authors, favoriteCount] = await Promise.all([getAuthors(user.id, filters), countFavoriteAuthors(user.id)]);
  const results = paginate(authors, filters.page);

  return (
    <>
      <ListHero
        {...page}
        links={authorLinks}
        current={page.path}
        stats={[
          { label: "Eşleşen yazar", value: results.total },
          { label: "Aktif filtre", value: activeFilters(page, filters).length },
          { label: "Favori yazar", value: favoriteCount },
        ]}
      />
      <FilterDesk page={page} filters={filters} canReadAdult={false} />
      <ListResults page={page} filters={filters} results={results} pageSize={pageSize}>
        <div className={cards.grid}>
          {(await withMetrics(results.items)).map((author) => (
            <AuthorCard
              key={author.id}
              author={author}
              returnPath={listHref(page, filters)}
              isSelf={author.id === user.publicId}
            />
          ))}
        </div>
      </ListResults>
    </>
  );
}
