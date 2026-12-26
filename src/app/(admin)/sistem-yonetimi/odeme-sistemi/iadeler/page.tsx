import { refundColumns } from "@/components/admin/SalesLists";
import { ListPage } from "@/components/admin/ListPage";
import { refundFilters, refundsPage as page, salesPaths } from "@/content/admin/commerce";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { countRefunds, getRefunds } from "@/server/admin/sales";

export const metadata = { title: page.seoTitle };

export default async function RefundsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(salesPaths.refunds);
  const filters = readFilterValues(refundFilters, await searchParams);
  const [counts, list] = await Promise.all([countRefunds(), getRefunds(filters.values, filters.page)]);
  const { metrics } = page;

  return (
    <ListPage
      path={salesPaths.refunds}
      page={page}
      metrics={[
        { label: metrics.total, value: counts.total },
        { label: metrics.requested, value: counts.of("requested") },
        { label: metrics.processing, value: counts.of("processing") },
        { label: metrics.processed, value: counts.of("processed") },
      ]}
      filters={{ fields: refundFilters, values: filters.values }}
      list={list}
      columns={refundColumns}
      exportName="refunds"
    />
  );
}
