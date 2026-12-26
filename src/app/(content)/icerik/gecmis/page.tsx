import { DataTable, Entry, Pager, type Column, type RowOf } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import { contentPaths, textPath } from "@/content/cms/navigation";
import { historyPage as page, overview } from "@/content/cms/pages";
import { editorSide } from "@/content/cms/texts";
import { filterHref } from "@/lib/admin/filters";
import { pageParam, type SearchParams } from "@/lib/catalog/query";
import { shortDateTime } from "@/lib/format";
import { requireContentRights } from "@/server/content/access";
import { getHistory } from "@/server/content/history";

export const metadata = { title: page.seoTitle };

const columns: Column<RowOf<typeof getHistory>>[] = [
  {
    title: page.columns.text,
    cell: ({ text }) => <Entry title={text.label} href={textPath(text.id)} notes={[text.path]} />,
  },
  { title: page.columns.version, cell: ({ version }) => editorSide.version(version) },
  { title: page.columns.by, cell: ({ createdBy }) => createdBy?.fullName ?? overview.unknown },
  { title: page.columns.date, cell: ({ createdAt }) => <time>{shortDateTime(createdAt)}</time> },
];

export default async function HistoryPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireContentRights(contentPaths.history);
  const list = await getHistory(pageParam((await searchParams).sayfa));

  return (
    <>
      <PageHeading {...page} />
      <Panel title={page.title} count={list.total}>
        <DataTable label={page.title} columns={columns} rows={list.rows} empty={page.empty} />
        <Pager list={list} noun={page.noun} hrefOf={(number) => filterHref(contentPaths.history, {}, number)} />
      </Panel>
    </>
  );
}
