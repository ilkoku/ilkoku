import { LedgerListPage } from "@/components/admin/LedgerListPage";
import { ledgerPages } from "@/content/admin/finance";
import type { SearchParams } from "@/lib/catalog/query";

export const metadata = { title: ledgerPages.campaigns.seoTitle };

export default function CampaignCostsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <LedgerListPage kind="campaigns" searchParams={searchParams} />;
}
