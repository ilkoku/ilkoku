import { AdultNotice } from "@/components/reader/AdultNotice";
import { FilterDesk } from "@/components/reader/FilterDesk";
import { ListHero } from "@/components/reader/ListHero";
import { ListResults } from "@/components/reader/ListResults";
import { WorkList } from "@/components/reader/WorkList";
import { discoverLinks, discoverPage as page } from "@/content/reader";
import type { SearchParams } from "@/lib/catalog/query";
import { activeFilters, listHref, readListFilters } from "@/lib/reader/filters";
import { requireReader } from "@/server/reader/access";
import { countFavoriteWorks, discoverWorks, pageSize } from "@/server/reader/works";

export const metadata = { title: page.seoTitle };

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { user, age } = await requireReader(page.path);
  const filters = readListFilters(await searchParams, page, age.canReadAdult);
  const [results, favoriteCount] = await Promise.all([
    discoverWorks({ id: user.id, ...age }, filters),
    countFavoriteWorks(user.id),
  ]);

  return (
    <>
      <ListHero
        {...page}
        links={discoverLinks}
        current={page.path}
        stats={[
          { label: "Eşleşen eser", value: results.total },
          { label: "Aktif filtre", value: activeFilters(page, filters).length },
          { label: "Favori eser", value: favoriteCount },
        ]}
      />
      <FilterDesk page={page} filters={filters} canReadAdult={age.canReadAdult} />
      <ListResults page={page} filters={filters} results={results} pageSize={pageSize}>
        <WorkList works={results.items} returnPath={listHref(page, filters)} />
      </ListResults>
      <AdultNotice age={age} path={page.path} />
    </>
  );
}
