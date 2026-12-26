import type { ReactNode } from "react";
import Link from "next/link";

import { FilterDesk } from "@/components/reader/FilterDesk";
import { ListHero } from "@/components/reader/ListHero";
import { ListResults } from "@/components/reader/ListResults";
import styles from "@/components/reader/reader-lists.module.css";
import { collectionTabs, interestLabels, publisherPaths, worksPage, authorsPage } from "@/content/publisher";
import type { ListPage } from "@/content/reader";
import type { SearchParams } from "@/lib/catalog/query";
import type { InterestKind } from "@/lib/publisher/interests";
import type { ShareEntity } from "@/lib/publisher/types";
import { listHref, readListFilters } from "@/lib/reader/filters";
import { hasPermission, requireMember } from "@/server/publisher/access";
import { getSavedAuthors, getSavedWorks } from "@/server/publisher/discovery";
import { pageSize } from "@/server/reader/works";

import { PublisherAuthors } from "./PublisherAuthors";
import { PublisherWorks } from "./PublisherWorks";

type Shelves = Record<ShareEntity, { page: ListPage; kind: InterestKind }>;

/** Beğeniler ve favoriler: eser ve yazar sekmeleri. Üye yalnız yetkisi olan sekmeyi görür. */
export async function CollectionPage({ shelves, query }: { shelves: Shelves; query: SearchParams }) {
  const wanted = query.tip === "yazar" ? "author" : "work";
  const permissionOf = (entity: ShareEntity) => interestLabels[shelves[entity].kind].permission;
  const path = listHref(shelves[wanted].page, readListFilters({}, shelves[wanted].page, false));
  const { member } = await requireMember(path, permissionOf("work"), permissionOf("author"));

  const entities = (["work", "author"] as const).filter((entity) => hasPermission(member, permissionOf(entity)));
  const current = entities.includes(wanted) ? wanted : entities[0];
  const tabs = (
    <nav className={styles.tabs} aria-label="Kayıt türü">
      {entities.map((entity) => (
        <Link
          key={entity}
          href={entity === "author" ? `${shelves.author.page.path}?tip=yazar` : shelves.work.page.path}
          aria-current={entity === current ? "page" : undefined}
        >
          {collectionTabs[entity]}
        </Link>
      ))}
    </nav>
  );
  return <Shelf {...shelves[current]} query={query} path={path} tabs={tabs} />;
}

type ShelfProps = { page: ListPage; kind: InterestKind; query: SearchParams; path: string; tabs?: ReactNode };

/** Yayınevinin tek türden ilişkilerinin listesi. */
export async function Shelf({ page, kind, query, path, tabs }: ShelfProps) {
  const { member, age } = await requireMember(path, interestLabels[kind].permission);
  const isWork = kind.startsWith("work");
  const filters = readListFilters(query, page, isWork && age.canReadAdult);
  const returnPath = listHref(page, filters);
  const works = isWork ? await getSavedWorks({ member, age }, kind, filters) : null;
  const authors = isWork ? null : await getSavedAuthors(member, kind, filters);
  const results = works ?? authors;
  const discover = isWork ? worksPage : authorsPage;

  return (
    <>
      <ListHero {...page} eyebrow={member.publisher} />
      {tabs}
      <FilterDesk page={page} filters={filters} canReadAdult={age.canReadAdult} />
      {results ? (
        <ListResults
          page={page}
          filters={filters}
          results={results}
          pageSize={pageSize}
          emptyLink={
            hasPermission(member, isWork ? "discover_works" : "discover_authors")
              ? { label: discover.title, href: isWork ? publisherPaths.works : publisherPaths.authors }
              : undefined
          }
        >
          {works ? <PublisherWorks member={member} works={works.items} returnPath={returnPath} /> : null}
          {authors ? <PublisherAuthors member={member} authors={authors.items} returnPath={returnPath} /> : null}
        </ListResults>
      ) : null}
    </>
  );
}
