import { PublisherWorks } from "@/components/publisher/PublisherWorks";
import { AdultNotice } from "@/components/reader/AdultNotice";
import { FilterDesk } from "@/components/reader/FilterDesk";
import { ListHero } from "@/components/reader/ListHero";
import { ListResults } from "@/components/reader/ListResults";
import { discoverLinks, worksPage as page } from "@/content/publisher";
import type { SearchParams } from "@/lib/catalog/query";
import { activeFilters, listHref, readListFilters } from "@/lib/reader/filters";
import { openLinks, requireMember } from "@/server/publisher/access";
import { discoverWorks } from "@/server/publisher/discovery";
import { pageSize } from "@/server/reader/works";

export const metadata = { title: page.seoTitle };

export default async function PublisherWorksPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { member, age } = await requireMember(page.path, "discover_works");
  const filters = readListFilters(await searchParams, page, age.canReadAdult);
  const results = await discoverWorks({ member, age }, filters);

  return (
    <>
      <ListHero
        {...page}
        eyebrow={`${member.publisher} · ${page.eyebrow}`}
        links={openLinks(member, discoverLinks)}
        current={page.path}
        stats={[
          { label: "Eşleşen eser", value: results.total },
          { label: "Aktif filtre", value: activeFilters(page, filters).length },
          { label: "Bu sayfada", value: results.items.length },
        ]}
      />
      <FilterDesk page={page} filters={filters} canReadAdult={age.canReadAdult} />
      <ListResults page={page} filters={filters} results={results} pageSize={pageSize}>
        <PublisherWorks member={member} works={results.items} returnPath={listHref(page, filters)} />
      </ListResults>
      <AdultNotice age={age} path={page.path} />
    </>
  );
}
