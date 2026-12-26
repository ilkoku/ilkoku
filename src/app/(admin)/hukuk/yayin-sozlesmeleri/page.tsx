import { Entry, Person, type Column, type RowOf } from "@/components/admin/DataTable";
import { ListPage } from "@/components/admin/ListPage";
import { Badge } from "@/components/admin/Panel";
import { contractPaths, versionText } from "@/content/admin/contracts";
import { publishingFilters, publishingPage as page, publishingStatus } from "@/content/admin/legal";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getPublishingList } from "@/server/admin/publishing-contracts";
import { authorName } from "@/server/reader/visible";

export const metadata = { title: page.seoTitle };

const columns: Column<RowOf<typeof getPublishingList>>[] = [
  {
    title: "Eser",
    cell: ({ id, work, contract, origin }) => (
      <Entry
        title={work.title}
        href={`${contractPaths.publishing}/${id}`}
        notes={[page.origin[origin], contract && versionText(contract.version)]}
      />
    ),
  },
  { title: "Yazar", cell: ({ author }) => <Person name={authorName(author)} email={author.email} /> },
  { title: "Yayınevi", cell: ({ publisher }) => publisher.companyName },
  {
    title: "Aşama",
    cell: ({ contract }) => {
      const { label, tone } = publishingStatus[contract?.status ?? "none"];
      return <Badge tone={tone}>{label}</Badge>;
    },
  },
  { title: "Son işlem", cell: ({ contract, updatedAt }) => shortDateTime(contract?.updatedAt ?? updatedAt) },
];

export default async function PublishingContractsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(contractPaths.publishing);
  const { values, page: number } = readFilterValues(publishingFilters, await searchParams);
  const list = await getPublishingList(values, number);

  return (
    <ListPage
      path={contractPaths.publishing}
      page={page}
      filters={{ fields: publishingFilters, values }}
      list={list}
      columns={columns}
    />
  );
}
