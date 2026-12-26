import { financePaths, ledgerPageFilters, ledgerPages, type LedgerPage } from "@/content/admin/finance";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { price } from "@/lib/commerce/money";
import { requireAdmin } from "@/server/admin/access";
import { getEntriesOf } from "@/server/admin/finance";

import { ledgerPageColumns } from "./FinanceLists";
import { ListPage } from "./ListPage";

type LedgerListPageProps = { kind: LedgerPage; searchParams: Promise<SearchParams> };

/** Komisyon, hakediş ve kampanya sayfaları: tek türdeki finans hareketleri ve toplamı. */
export async function LedgerListPage({ kind, searchParams }: LedgerListPageProps) {
  const path = financePaths[kind];
  const page = ledgerPages[kind];
  await requireAdmin(path);
  const { values, page: number } = readFilterValues(ledgerPageFilters, await searchParams);
  const { list, total } = await getEntriesOf(kind, values, number);

  return (
    <ListPage
      path={path}
      page={page}
      metrics={[{ label: page.total, value: price(total) }]}
      filters={{ fields: ledgerPageFilters, values }}
      list={list}
      exportName={kind}
      columns={ledgerPageColumns(kind)}
    />
  );
}
