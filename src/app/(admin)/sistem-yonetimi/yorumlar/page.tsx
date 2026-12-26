import { DataTable, Pager } from "@/components/admin/DataTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Metrics, Panel } from "@/components/admin/Panel";
import { commentColumns } from "@/components/admin/WorkLists";
import { adminPaths } from "@/content/admin/navigation";
import { commentFilters, commentsPage as page } from "@/content/admin/works";
import { filterHref, readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { countComments, getComments } from "@/server/admin/works";

export const metadata = { title: page.seoTitle };

export default async function CommentsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.comments);
  const filters = readFilterValues(commentFilters, await searchParams);
  const [counts, comments] = await Promise.all([countComments(), getComments(filters.values, filters.page)]);
  const { title, noun, empty } = page.list;

  return (
    <>
      <PageHeading {...page} />
      <Metrics
        items={[
          { label: "Toplam yorum", value: counts.total },
          { label: "Görünür", value: counts.visible },
          { label: "Bildirildi", value: counts.reported },
          { label: "Gizli", value: counts.hidden },
        ]}
      />
      <Panel title={title} count={`${comments.total} ${noun}`}>
        <FilterForm action={adminPaths.comments} fields={commentFilters} values={filters.values} />
        <DataTable label={title} columns={commentColumns} rows={comments.rows} empty={empty} />
        <Pager list={comments} noun={noun} hrefOf={(number) => filterHref(adminPaths.comments, filters.values, number)} />
      </Panel>
    </>
  );
}
