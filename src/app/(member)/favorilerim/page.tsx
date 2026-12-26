import Link from "next/link";

import { AuthorRow } from "@/components/reader/AuthorCard";
import cards from "@/components/reader/author-card.module.css";
import { FilterDesk } from "@/components/reader/FilterDesk";
import { ListHero } from "@/components/reader/ListHero";
import { ListResults } from "@/components/reader/ListResults";
import { ReaderWorksPage } from "@/components/reader/ReaderWorksPage";
import styles from "@/components/reader/reader-lists.module.css";
import { favoriteAuthorsPage, favoriteWorksPage } from "@/content/reader";
import type { SearchParams } from "@/lib/catalog/query";
import { listHref, readListFilters } from "@/lib/reader/filters";
import { requireReader } from "@/server/reader/access";
import { getAuthors } from "@/server/reader/authors";
import { pageSize, paginate } from "@/server/reader/works";

export const metadata = { title: favoriteWorksPage.seoTitle };

const authorsPath = "/favorilerim?tip=yazar";

export default async function FavoritesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const showsAuthors = query.tip === "yazar";
  const { user, age } = await requireReader(showsAuthors ? authorsPath : favoriteWorksPage.path);

  const tabs = (
    <nav className={styles.tabs} aria-label="Favori türü">
      <Link href={favoriteWorksPage.path} aria-current={showsAuthors ? undefined : "page"}>
        Eserler
      </Link>
      <Link href={authorsPath} aria-current={showsAuthors ? "page" : undefined}>
        Yazarlar
      </Link>
    </nav>
  );

  if (!showsAuthors) {
    const filters = readListFilters(query, favoriteWorksPage, age.canReadAdult);
    return (
      <ReaderWorksPage page={favoriteWorksPage} shelf="favorites" reader={{ id: user.id, ...age }} filters={filters} tabs={tabs} />
    );
  }

  const page = favoriteAuthorsPage;
  const filters = readListFilters(query, page, false);
  const authors = await getAuthors(user.id, filters, { readerAuthorFavoritesReceived: { some: { userId: user.id } } });
  const results = paginate(authors, filters.page);

  return (
    <>
      <ListHero {...page} />
      {tabs}
      <FilterDesk page={page} filters={filters} canReadAdult={false} />
      <ListResults
        page={page}
        filters={filters}
        results={results}
        pageSize={pageSize}
        emptyLink={{ label: "Yazarları keşfet", href: "/yazar-kesfet" }}
      >
        <div className={cards.rows}>
          {results.items.map((author) => (
            <AuthorRow key={author.id} author={author} returnPath={listHref(page, filters)} />
          ))}
        </div>
      </ListResults>
    </>
  );
}
