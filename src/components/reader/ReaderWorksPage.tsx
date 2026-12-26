import type { ReactNode } from "react";

import type { ListPage } from "@/content/reader";
import { listHref, type ListFilters } from "@/lib/reader/filters";
import { getShelf, pageSize, paginate, type Reader, type Shelf } from "@/server/reader/works";

import { FilterDesk } from "./FilterDesk";
import { ListHero } from "./ListHero";
import { ListResults } from "./ListResults";
import { WorkList } from "./WorkList";

type ReaderWorksPageProps = { page: ListPage; shelf: Shelf; reader: Reader; filters: ListFilters; tabs?: ReactNode };

/** Okurun kendi raflarından biri: devam edilenler, tamamlananlar ya da favoriler. */
export async function ReaderWorksPage({ page, shelf, reader, filters, tabs }: ReaderWorksPageProps) {
  const results = paginate(await getShelf(reader, shelf, filters), filters.page);

  return (
    <>
      <ListHero {...page} />
      {tabs}
      <FilterDesk page={page} filters={filters} canReadAdult={reader.canReadAdult} />
      <ListResults
        page={page}
        filters={filters}
        results={results}
        pageSize={pageSize}
        emptyLink={{ label: "Eserleri keşfet", href: "/kesfet" }}
      >
        <WorkList works={results.items} returnPath={listHref(page, filters)} />
      </ListResults>
    </>
  );
}
