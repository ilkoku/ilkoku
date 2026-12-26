import { EditorWorks } from "@/components/editor/EditorWorks";
import { AdultNotice } from "@/components/reader/AdultNotice";
import { FilterDesk } from "@/components/reader/FilterDesk";
import { ListHero } from "@/components/reader/ListHero";
import { ListResults } from "@/components/reader/ListResults";
import { editorDiscoverLinks, editorWorksPage as page } from "@/content/editor";
import type { SearchParams } from "@/lib/catalog/query";
import { activeFilters, listHref, readListFilters } from "@/lib/reader/filters";
import { requireEditor } from "@/server/editor/access";
import { discoverWorks } from "@/server/editor/works";
import { pageSize } from "@/server/reader/works";

export const metadata = { title: page.seoTitle };

export default async function EditorWorksPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { user, age } = await requireEditor(page.path);
  const filters = readListFilters(await searchParams, page, age.canReadAdult);
  const results = await discoverWorks({ id: user.id, ...age }, filters);

  return (
    <>
      <ListHero
        {...page}
        links={editorDiscoverLinks}
        current={page.path}
        stats={[
          { label: "Eşleşen eser", value: results.total },
          { label: "Aktif filtre", value: activeFilters(page, filters).length },
          { label: "Bu sayfada", value: results.items.length },
        ]}
      />
      <FilterDesk page={page} filters={filters} canReadAdult={age.canReadAdult} />
      <ListResults page={page} filters={filters} results={results} pageSize={pageSize}>
        <EditorWorks works={results.items} returnPath={listHref(page, filters)} />
      </ListResults>
      <AdultNotice age={age} path={page.path} />
    </>
  );
}
