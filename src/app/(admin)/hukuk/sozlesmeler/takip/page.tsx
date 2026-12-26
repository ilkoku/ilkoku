import { trackingColumns } from "@/components/admin/ContractLists";
import { ListPage } from "@/components/admin/ListPage";
import { contractPaths, contractsOverview, trackingFilters, trackingPage as page } from "@/content/admin/contracts";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { getContractCounts, getTrackedContracts } from "@/server/admin/contracts";

export const metadata = { title: page.seoTitle };

export default async function ContractTrackingPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(contractPaths.tracking);
  const { values, page: number } = readFilterValues(trackingFilters, await searchParams);
  const [counts, list] = await Promise.all([getContractCounts(), getTrackedContracts(values, number)]);
  const labels = { ...contractsOverview.metrics, ...page.metrics };

  return (
    <ListPage
      path={contractPaths.tracking}
      page={page}
      metrics={(
        ["manual", "waiting", "unopened", "reminded", "accepted", "rejected", "cancelled", "registration"] as const
      ).map((name) => ({ label: labels[name], value: counts[name] }))}
      filters={{ fields: trackingFilters, values }}
      list={list}
      columns={trackingColumns}
    />
  );
}
