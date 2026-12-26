import { orderColumns } from "@/components/admin/SalesLists";
import { ListPage } from "@/components/admin/ListPage";
import { orderFilters, ordersPage as page, salesPaths } from "@/content/admin/commerce";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { countOrders, getOrders } from "@/server/admin/sales";

export const metadata = { title: page.seoTitle };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(salesPaths.orders);
  const filters = readFilterValues(orderFilters, await searchParams);
  const [counts, list] = await Promise.all([countOrders(), getOrders(filters.values, filters.page)]);
  const { metrics } = page;

  return (
    <ListPage
      path={salesPaths.orders}
      page={page}
      metrics={[
        { label: metrics.total, value: counts.total },
        { label: metrics.pending, value: counts.of("pending_payment") },
        { label: metrics.paid, value: counts.of("paid"), text: page.paidNote },
        { label: metrics.refunded, value: counts.of("refunded") },
      ]}
      filters={{ fields: orderFilters, values: filters.values }}
      list={list}
      columns={orderColumns}
      exportName="orders"
    />
  );
}
