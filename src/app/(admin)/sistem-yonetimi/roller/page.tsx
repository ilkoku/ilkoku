import { FilterForm } from "@/components/admin/FilterForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Metrics, Panel } from "@/components/admin/Panel";
import styles from "@/components/admin/admin.module.css";
import { RoleRequestCard } from "@/components/admin/RoleRequestCard";
import { requestFilters, rolesPage as page } from "@/content/admin/applications";
import { adminPaths } from "@/content/admin/navigation";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { countRoleRequests, getOpenPublishers, getRoleRequests } from "@/server/admin/role-requests";

export const metadata = { title: page.seoTitle };

export default async function RolesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.roles);
  const { values } = readFilterValues(requestFilters, await searchParams);
  const [counts, requests, publishers] = await Promise.all([
    countRoleRequests(),
    getRoleRequests(values),
    getOpenPublishers(),
  ]);

  return (
    <>
      <PageHeading {...page} />
      <Metrics
        items={[
          { label: "Toplam bekleyen", value: counts.pending },
          { label: "Editör başvuruları", value: counts.editors, text: "Karar bekliyor" },
          { label: "Yayınevi başvuruları", value: counts.publishers, text: "Karar bekliyor" },
          { label: "Bugün gelen", value: counts.today },
        ]}
      />
      <Panel eyebrow={page.list.eyebrow} title={page.list.title} count={`${requests.length} başvuru`}>
        <FilterForm action={adminPaths.roles} fields={requestFilters} values={values} />
        {requests.length === 0 ? <p className={styles.empty}>{page.list.empty}</p> : null}
        {requests.map((request) => (
          <RoleRequestCard key={request.id} record={request} publishers={publishers} />
        ))}
      </Panel>
    </>
  );
}
