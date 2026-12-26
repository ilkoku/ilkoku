import { entitlementColumns } from "@/components/admin/SalesLists";
import { ListPage } from "@/components/admin/ListPage";
import { entitlementFilters, entitlementsPage as page, salesPaths } from "@/content/admin/commerce";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { countEntitlements, getEntitlements } from "@/server/admin/sales";

export const metadata = { title: page.seoTitle };

export default async function EntitlementsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(salesPaths.entitlements);
  const filters = readFilterValues(entitlementFilters, await searchParams);
  const [counts, list] = await Promise.all([countEntitlements(), getEntitlements(filters.values, filters.page)]);
  const { metrics } = page;

  return (
    <ListPage
      path={salesPaths.entitlements}
      page={page}
      metrics={[
        { label: metrics.total, value: counts.total },
        { label: metrics.active, value: counts.of("active") },
        { label: metrics.revoked, value: counts.of("revoked") },
        { label: metrics.refunded, value: counts.of("refunded") },
      ]}
      filters={{ fields: entitlementFilters, values: filters.values }}
      list={list}
      columns={entitlementColumns}
    />
  );
}
