import { LedgerListPage } from "@/components/admin/LedgerListPage";
import { ledgerPages } from "@/content/admin/finance";
import type { SearchParams } from "@/lib/catalog/query";

export const metadata = { title: ledgerPages.earnings.seoTitle };

export default function AuthorEarningsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <LedgerListPage kind="earnings" searchParams={searchParams} />;
}
