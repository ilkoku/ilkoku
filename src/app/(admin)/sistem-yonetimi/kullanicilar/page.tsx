import { DataTable, Pager } from "@/components/admin/DataTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import { userColumns } from "@/components/admin/UserLists";
import { adminPaths } from "@/content/admin/navigation";
import { userFilters, usersPage as page } from "@/content/admin/people";
import { filterHref, readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { getUsers } from "@/server/admin/people";

export const metadata = { title: page.seoTitle };

export default async function UsersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.users);
  const filters = readFilterValues(userFilters, await searchParams);
  const users = await getUsers(filters.values, filters.page);
  const { eyebrow, title, noun, empty } = page.list;

  return (
    <>
      <PageHeading {...page} />
      <Panel eyebrow={eyebrow} title={title} count={`${users.total} ${noun}`}>
        <FilterForm action={adminPaths.users} fields={userFilters} values={filters.values} />
        <DataTable label={title} columns={userColumns} rows={users.rows} empty={empty} />
        <Pager list={users} noun={noun} hrefOf={(number) => filterHref(adminPaths.users, filters.values, number)} />
      </Panel>
    </>
  );
}
