import Form from "next/form";

import night from "@/components/account/night.module.css";
import styles from "@/components/publisher/publisher.module.css";
import { SharedCard } from "@/components/publisher/SharedCard";
import { ListHero } from "@/components/reader/ListHero";
import { Pages, ResultCount } from "@/components/reader/Paging";
import lists from "@/components/reader/reader-lists.module.css";
import { EmptyState } from "@/components/writer/EmptyState";
import { publisherPaths, sharedPage as page } from "@/content/publisher";
import type { SearchParams } from "@/lib/catalog/query";
import { readShareFilters, shareHref, type ShareFilters } from "@/lib/publisher/share-filters";
import { hasPermission, requireMember } from "@/server/publisher/access";
import { getSharedItems } from "@/server/publisher/sharing";
import { pageSize } from "@/server/reader/works";

export const metadata = { title: page.seoTitle };

function Filters({ filters }: { filters: ShareFilters }) {
  const { fields, kinds } = page;
  return (
    <details className={lists.filters} open>
      <summary>
        <span>
          <span className={night.eyebrow}>{page.eyebrow}</span>
          <strong>{page.filterTitle}</strong>
        </span>
      </summary>
      <Form key={JSON.stringify(filters)} action={publisherPaths.shared} scroll={false}>
        <label className={lists.search}>
          {fields.search}
          <input type="search" name="arama" maxLength={160} placeholder={page.placeholder} defaultValue={filters.arama} />
        </label>
        <label>
          {fields.kind}
          <select name="tip" defaultValue={filters.tip ?? ""}>
            <option value="">{fields.all}</option>
            <option value="eser">{kinds.work}</option>
            <option value="yazar">{kinds.author}</option>
          </select>
        </label>
        <label>
          {fields.read}
          <select name="okunma" defaultValue={filters.okunma ?? ""}>
            <option value="">{fields.all}</option>
            <option value="okunmamis">{page.unread}</option>
          </select>
        </label>
        <button type="submit" className={night.button}>
          {page.submit}
        </button>
      </Form>
      {filters.arama || filters.tip || filters.okunma ? null : <p className={lists.hint}>{page.filterHint}</p>}
    </details>
  );
}

export default async function SharedItemsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { member, age } = await requireMember(publisherPaths.shared, "view_shared_items");
  const filters = readShareFilters(await searchParams);
  const results = await getSharedItems(member, age.canReadAdult, filters);

  return (
    <>
      <ListHero eyebrow={member.publisher} title={page.title} text={page.text} />
      <Filters filters={filters} />
      <ResultCount results={results} pageSize={pageSize} noun={page.noun} />
      {results.items.length > 0 ? (
        <ul className={styles.list}>
          {results.items.map((item) => (
            <SharedCard key={item.id} item={item} canOpenPassport={hasPermission(member, "view_authorized_passport")} />
          ))}
        </ul>
      ) : (
        <EmptyState icon="✦" {...page.empty} />
      )}
      <Pages page={results.page} pageCount={results.pageCount} hrefOf={(target) => shareHref(filters, target)} />
    </>
  );
}
