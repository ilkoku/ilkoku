import { DataTable, Pager } from "@/components/admin/DataTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Metrics, Panel } from "@/components/admin/Panel";
import { readerColumns } from "@/components/admin/UserLists";
import { adminPaths } from "@/content/admin/navigation";
import { readerFilters, readersPage as page } from "@/content/admin/people";
import { filterHref, readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { countReaders, getReaders } from "@/server/admin/people";

export const metadata = { title: page.seoTitle };

export default async function ReadersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.readers);
  const filters = readFilterValues(readerFilters, await searchParams);
  const [counts, readers] = await Promise.all([countReaders(), getReaders(filters.values, filters.page)]);
  const { title, noun, empty } = page.list;

  return (
    <>
      <PageHeading {...page} />
      <Metrics
        items={[
          { label: "Toplam okuyucu", value: counts.total },
          { label: "Aktif okuyucu", value: counts.active },
          { label: "Okumaya başlayan", value: counts.reading },
          { label: "Yorum yapan", value: counts.commenting },
        ]}
      />
      <Panel title={title} count={readers.total}>
        <FilterForm action={adminPaths.readers} fields={readerFilters} values={filters.values} />
        <DataTable label={title} columns={readerColumns} rows={readers.rows} empty={empty} />
        <Pager list={readers} noun={noun} hrefOf={(number) => filterHref(adminPaths.readers, filters.values, number)} />
      </Panel>
    </>
  );
}
