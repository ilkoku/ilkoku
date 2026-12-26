import { LedgerListPage } from "@/components/admin/LedgerListPage";
import { ledgerPages } from "@/content/admin/finance";
import type { SearchParams } from "@/lib/catalog/query";

export const metadata = { title: ledgerPages.commission.seoTitle };

export default function CommissionIncomePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <LedgerListPage kind="commission" searchParams={searchParams} />;
}
