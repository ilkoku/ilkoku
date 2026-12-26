import { balanceColumns } from "@/components/admin/FinanceLists";
import { ListPage } from "@/components/admin/ListPage";
import { balanceFilters, financePaths, balancesPage as page } from "@/content/admin/finance";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { getBalances } from "@/server/admin/finance";

export const metadata = { title: page.seoTitle };

export default async function BalancesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(financePaths.balances);
  const { values, page: number } = readFilterValues(balanceFilters, await searchParams);
  const list = await getBalances(values, number);

  return (
    <ListPage
      path={financePaths.balances}
      page={page}
      filters={{ fields: balanceFilters, values }}
      list={list}
      columns={balanceColumns}
    />
  );
}
