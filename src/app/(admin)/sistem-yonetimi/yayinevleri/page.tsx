import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { publisherColumns } from "@/components/admin/ApplicationLists";
import { DataTable, Pager } from "@/components/admin/DataTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import { publisherFilters, publishersPage as page } from "@/content/admin/applications";
import { adminPaths } from "@/content/admin/navigation";
import { filterHref, readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { getPublisherOrphans, getPublishers } from "@/server/admin/publishers";

export const metadata = { title: page.seoTitle };

export default async function PublishersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.publishers);
  const filters = readFilterValues(publisherFilters, await searchParams);
  const [orphans, publishers] = await Promise.all([getPublisherOrphans(), getPublishers(filters.values, filters.page)]);
  const { title, noun, empty } = page.list;

  return (
    <>
      <PageHeading {...page}>
        <Link href={`${adminPaths.roles}?durum=pending&rol=publisher`} className={styles.primary}>
          {page.applications}
        </Link>
      </PageHeading>
      {orphans.length > 0 ? (
        <section className={styles.notice} data-tone="wait">
          <strong>{page.orphans.title(orphans.length)}</strong>
          <p>{page.orphans.text}</p>
          <ul>
            {orphans.map(({ id, publicId, fullName, email }) => (
              <li key={id}>
                <Link href={`${adminPaths.users}/${publicId}`}>
                  {fullName} · {email}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Panel title={title} count={`${publishers.total} ${noun}`}>
        <FilterForm action={adminPaths.publishers} fields={publisherFilters} values={filters.values} />
        <DataTable label={title} columns={publisherColumns} rows={publishers.rows} empty={empty} />
        <Pager
          list={publishers}
          noun={noun}
          hrefOf={(number) => filterHref(adminPaths.publishers, filters.values, number)}
        />
      </Panel>
    </>
  );
}
