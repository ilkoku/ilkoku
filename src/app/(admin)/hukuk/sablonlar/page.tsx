import Link from "next/link";

import { templateColumns } from "@/components/admin/ContractLists";
import { ListPage } from "@/components/admin/ListPage";
import { contractPaths, templateFilters, templatesPage as page, templateStatus } from "@/content/admin/contracts";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { templateSteps } from "@/lib/contracts/templates";
import { requireAdmin } from "@/server/admin/access";
import { countTemplates, getTemplates } from "@/server/admin/contract-templates";

export const metadata = { title: page.seoTitle };

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(contractPaths.templates);
  const { values, page: number } = readFilterValues(templateFilters, await searchParams);
  const [count, list] = await Promise.all([countTemplates(), getTemplates(values, number)]);

  return (
    <ListPage
      path={contractPaths.templates}
      page={page}
      links={<Link href={contractPaths.newTemplate}>{page.create}</Link>}
      metrics={templateSteps.map((step) => ({ label: templateStatus[step].label, value: count(step) }))}
      filters={{ fields: templateFilters, values }}
      list={list}
      columns={templateColumns}
    />
  );
}
