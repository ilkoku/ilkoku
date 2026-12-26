import { AuthorCard } from "@/components/reader/AuthorCard";
import cards from "@/components/reader/author-card.module.css";
import { FilterDesk } from "@/components/reader/FilterDesk";
import { ListHero } from "@/components/reader/ListHero";
import { ListResults } from "@/components/reader/ListResults";
import { editorAuthorsPage as page, editorDiscoverLinks } from "@/content/editor";
import type { SearchParams } from "@/lib/catalog/query";
import { activeFilters, listHref, readListFilters } from "@/lib/reader/filters";
import { requireEditor } from "@/server/editor/access";
import { getAuthors, withMetrics } from "@/server/reader/authors";
import { pageSize, paginate } from "@/server/reader/works";

export const metadata = { title: page.seoTitle };

export default async function EditorAuthorsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { user } = await requireEditor(page.path);
  const filters = readListFilters(await searchParams, page, false);
  const results = paginate(await getAuthors(user.id, filters), filters.page);

  return (
    <>
      <ListHero
        {...page}
        links={editorDiscoverLinks}
        current={page.path}
        stats={[
          { label: "Eşleşen yazar", value: results.total },
          { label: "Aktif filtre", value: activeFilters(page, filters).length },
          { label: "Bu sayfada", value: results.items.length },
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
              actions={null}
              chips={[author.city ?? "Şehir belirtilmedi", ...author.genres, `${author.reportCount} editör görüşü`]}
            />
          ))}
        </div>
      </ListResults>
    </>
  );
}
