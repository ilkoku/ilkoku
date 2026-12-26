import { ledgerColumns } from "@/components/admin/FinanceLists";
import { ListPage } from "@/components/admin/ListPage";
import { ledgerFilters, financePaths, ledgerPage as page } from "@/content/admin/finance";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { getEntries } from "@/server/admin/finance";

export const metadata = { title: page.seoTitle };

export default async function LedgerPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(financePaths.ledger);
  const { values, page: number } = readFilterValues(ledgerFilters, await searchParams);
  const list = await getEntries(values, number);

  return (
    <ListPage
      path={financePaths.ledger}
      page={page}
      filters={{ fields: ledgerFilters, values }}
      list={list}
      columns={ledgerColumns}
      exportName="ledger"
    />
  );
}
