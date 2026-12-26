import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { DataTable } from "@/components/admin/DataTable";
import { Panel } from "@/components/admin/Panel";
import { freeOrderColumns, paymentColumns } from "@/components/admin/SalesLists";
import { ListPage } from "@/components/admin/ListPage";
import { paymentFilters, paymentsPage as page, salesPaths } from "@/content/admin/commerce";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { countPayments, getFreeOrders, getPayments } from "@/server/admin/sales";

export const metadata = { title: page.seoTitle };

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(salesPaths.payments);
  const filters = readFilterValues(paymentFilters, await searchParams);
  const [counts, list, free] = await Promise.all([
    countPayments(),
    getPayments(filters.values, filters.page),
    getFreeOrders(),
  ]);
  const { metrics } = page;

  return (
    <ListPage
      path={salesPaths.payments}
      page={page}
      metrics={[
        { label: metrics.total, value: counts.total },
        { label: metrics.pending, value: counts.of("pending") },
        { label: metrics.succeeded, value: counts.of("succeeded") },
        { label: metrics.failed, value: counts.of("failed") },
      ]}
      filters={{ fields: paymentFilters, values: filters.values }}
      list={list}
      columns={paymentColumns}
      exportName="payments"
    >
      <Panel title={page.free.title} count={free.total} action={<Link href={salesPaths.orders}>{page.free.all}</Link>}>
        <p className={styles.text}>{page.free.text}</p>
        <DataTable label={page.free.title} columns={freeOrderColumns} rows={free.orders} empty={page.free.empty} />
      </Panel>
    </ListPage>
  );
}
