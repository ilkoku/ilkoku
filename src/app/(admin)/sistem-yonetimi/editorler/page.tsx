import Link from "next/link";

import admin from "@/components/admin/admin.module.css";
import { DataTable, Pager } from "@/components/admin/DataTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import { editorColumns } from "@/components/admin/UserLists";
import { adminPaths } from "@/content/admin/navigation";
import { editorFilters, editorsPage as page } from "@/content/admin/people";
import { filterHref, readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { countEditorCandidates, getEditors } from "@/server/admin/people";

export const metadata = { title: page.seoTitle };

export default async function EditorsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.editors);
  const filters = readFilterValues(editorFilters, await searchParams);
  const [candidates, editors] = await Promise.all([countEditorCandidates(), getEditors(filters.values, filters.page)]);
  const { title, noun, empty } = page.list;

  return (
    <>
      <PageHeading {...page}>
        <Link href={`${adminPaths.roles}?durum=pending&rol=editor`} className={admin.primary}>
          {page.pending(candidates)}
        </Link>
      </PageHeading>
      <Panel title={title} count={editors.total}>
        <FilterForm action={adminPaths.editors} fields={editorFilters} values={filters.values} />
        <DataTable label={title} columns={editorColumns} rows={editors.rows} empty={empty} />
        <Pager list={editors} noun={noun} hrefOf={(number) => filterHref(adminPaths.editors, filters.values, number)} />
      </Panel>
    </>
  );
}
