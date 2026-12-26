import { PublisherAuthors } from "@/components/publisher/PublisherAuthors";
import { FilterDesk } from "@/components/reader/FilterDesk";
import { ListHero } from "@/components/reader/ListHero";
import { ListResults } from "@/components/reader/ListResults";
import { authorsPage as page, discoverLinks } from "@/content/publisher";
import type { SearchParams } from "@/lib/catalog/query";
import { activeFilters, listHref, readListFilters } from "@/lib/reader/filters";
import { openLinks, requireMember } from "@/server/publisher/access";
import { discoverAuthors } from "@/server/publisher/discovery";
import { pageSize } from "@/server/reader/works";

export const metadata = { title: page.seoTitle };

export default async function PublisherAuthorsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { member } = await requireMember(page.path, "discover_authors");
  const filters = readListFilters(await searchParams, page, false);
  const results = await discoverAuthors(member, filters);

  return (
    <>
      <ListHero
        {...page}
        eyebrow={`${member.publisher} · ${page.eyebrow}`}
        links={openLinks(member, discoverLinks)}
        current={page.path}
        stats={[
          { label: "Eşleşen yazar", value: results.total },
          { label: "Aktif filtre", value: activeFilters(page, filters).length },
          { label: "Bu sayfada", value: results.items.length },
        ]}
      />
      <FilterDesk page={page} filters={filters} canReadAdult={false} />
      <ListResults page={page} filters={filters} results={results} pageSize={pageSize}>
        <PublisherAuthors member={member} authors={results.items} returnPath={listHref(page, filters)} />
      </ListResults>
    </>
  );
}
