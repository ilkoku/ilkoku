import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { DataTable, Pager } from "@/components/admin/DataTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import { workColumns } from "@/components/admin/WorkLists";
import { adminPaths } from "@/content/admin/navigation";
import { workFilters, worksPage as page } from "@/content/admin/works";
import { filterHref, readFilterValues } from "@/lib/admin/filters";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { getAuthorName, getWorks } from "@/server/admin/works";
import { authorName } from "@/server/reader/visible";

export const metadata = { title: page.seoTitle };

export default async function WorksPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.works);
  const query = await searchParams;
  const filters = readFilterValues(workFilters, query);
  const authorId = textParam(query.yazar, 24);
  const [author, works] = await Promise.all([
    authorId ? getAuthorName(authorId) : null,
    getWorks(filters.values, authorId, filters.page),
  ]);
  const { title, noun, empty } = page.list;

  return (
    <>
      <PageHeading {...page} />
      <Panel title={title} count={`${works.total} ${noun}`}>
        <FilterForm action={adminPaths.works} fields={workFilters} values={filters.values} hidden={{ yazar: authorId }} />
        {author ? (
          <p className={styles.notice}>
            {page.ofAuthor(authorName(author))} <Link href={adminPaths.works}>Bütün eserler</Link>
          </p>
        ) : null}
        <DataTable label={title} columns={workColumns} rows={works.rows} empty={empty} />
        <Pager
          list={works}
          noun={noun}
          hrefOf={(number) => filterHref(adminPaths.works, { ...filters.values, yazar: authorId }, number)}
        />
      </Panel>
    </>
  );
}
