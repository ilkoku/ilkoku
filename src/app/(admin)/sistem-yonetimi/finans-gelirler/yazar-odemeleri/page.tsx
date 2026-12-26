import { payoutColumns } from "@/components/admin/FinanceLists";
import { ListPage } from "@/components/admin/ListPage";
import { Notice } from "@/components/admin/Panel";
import { payoutFilters, financePaths, payoutsPage as page } from "@/content/admin/finance";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { getPayoutRecords } from "@/server/admin/finance";

export const metadata = { title: page.seoTitle };

export default async function PayoutsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(financePaths.payouts);
  const { values, page: number } = readFilterValues(payoutFilters, await searchParams);
  const list = await getPayoutRecords(values, number);

  return (
    <ListPage
      path={financePaths.payouts}
      page={page}
      filters={{ fields: payoutFilters, values }}
      list={list}
      columns={payoutColumns}
      exportName="payouts"
    >
      <Notice {...page.notice} />
    </ListPage>
  );
}
