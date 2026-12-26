import Link from "next/link";

import admin from "@/components/admin/admin.module.css";
import { DataTable, Pager } from "@/components/admin/DataTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Metrics, Panel } from "@/components/admin/Panel";
import { writerColumns } from "@/components/admin/UserLists";
import { adminHome, adminPaths } from "@/content/admin/navigation";
import { writerFilters, writersPage as page } from "@/content/admin/people";
import { filterHref, readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { countWriters, getWriters } from "@/server/admin/people";

export const metadata = { title: page.seoTitle };

export default async function WritersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.writers);
  const filters = readFilterValues(writerFilters, await searchParams);
  const [counts, writers] = await Promise.all([countWriters(), getWriters(filters.values, filters.page)]);
  const { eyebrow, title, noun, empty } = page.list;

  return (
    <>
      <PageHeading {...page}>
        <Link href={adminPaths.roles}>{page.links.roles}</Link>
        <Link href={adminPaths.works} className={admin.primary}>
          {page.links.works}
        </Link>
        <Link href={`${adminHome}/finans-gelirler/yazar-vergi-inceleme`}>{page.links.tax}</Link>
        <Link href={`${adminHome}/finans-gelirler/komisyon-yonetimi`}>{page.links.commission}</Link>
      </PageHeading>
      <Metrics
        items={[
          { label: "Toplam yazar", value: counts.total, text: "Kayıtlı yazar hesabı" },
          { label: "Aktif", value: counts.active, text: "Platformu kullanabilen" },
          { label: "Eser sahibi", value: counts.withWorks, text: "En az bir eser oluşturan" },
          { label: "İnceleme gerekli", value: counts.suspended, text: "Askıdaki hesaplar" },
        ]}
      />
      <Panel eyebrow={eyebrow} title={title} count={`${writers.total} ${noun}`}>
        <FilterForm action={adminPaths.writers} fields={writerFilters} values={filters.values} />
        <DataTable label={title} columns={writerColumns} rows={writers.rows} empty={empty} />
        <Pager list={writers} noun={noun} hrefOf={(number) => filterHref(adminPaths.writers, filters.values, number)} />
      </Panel>
    </>
  );
}
