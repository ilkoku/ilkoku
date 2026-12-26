import { DataTable, Pager } from "@/components/admin/DataTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { logColumns } from "@/components/admin/LogLists";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import { logFilters, logPage as page } from "@/content/admin/audit";
import { adminPaths } from "@/content/admin/navigation";
import { filterHref, readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { getLogs } from "@/server/admin/logs";

export const metadata = { title: page.seoTitle };

export default async function LogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.log);
  const filters = readFilterValues(logFilters, await searchParams);
  const logs = await getLogs(filters.values, filters.page);
  const { title, noun, empty } = page.list;

  return (
    <>
      <PageHeading {...page} />
      <Panel title={title} count={`${logs.total.toLocaleString("tr-TR")} ${noun}`}>
        <FilterForm action={adminPaths.log} fields={logFilters} values={filters.values} />
        <DataTable label={title} columns={logColumns} rows={logs.rows} empty={empty} />
        <Pager list={logs} noun={noun} hrefOf={(number) => filterHref(adminPaths.log, filters.values, number)} />
      </Panel>
    </>
  );
}
