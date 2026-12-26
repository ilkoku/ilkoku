import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { DataTable, Pager } from "@/components/admin/DataTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { accessColumns } from "@/components/admin/LogLists";
import { PageHeading } from "@/components/admin/PageHeading";
import { Metrics, Panel } from "@/components/admin/Panel";
import { securityFilters, securityPage as page } from "@/content/admin/audit";
import { adminPaths } from "@/content/admin/navigation";
import { filterHref, readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { countAccess, getAccessRecords } from "@/server/admin/logs";

export const metadata = { title: page.seoTitle };

export default async function ReadingSecurityPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.readingSecurity);
  const filters = readFilterValues(securityFilters, await searchParams);
  const [counts, records] = await Promise.all([countAccess(), getAccessRecords(filters.values, filters.page)]);
  const { title, noun, empty } = page.list;

  return (
    <>
      <PageHeading {...page}>
        <Link href={filterHref(adminPaths.log, { islem: "reading_access_flagged" })}>{page.log}</Link>
      </PageHeading>
      <Metrics
        items={[
          { label: "Toplam okuma aralığı", value: counts.total, text: "15 dakikalık tekil kayıt" },
          { label: "İncelenecek", value: counts.watched, text: "Erişim kendiliğinden kesilmez" },
          { label: "Mobil ve tablet", value: counts.mobile, text: "Cihaz ayrıntısı saklanmaz" },
          { label: "Son 24 saat", value: counts.recent, text: "Güncel okumalar" },
        ]}
      />
      <section className={styles.notice} data-tone="good">
        <strong>{page.privacy.title}</strong>
        <p>{page.privacy.text}</p>
      </section>
      <Panel title={title} count={`${records.total.toLocaleString("tr-TR")} ${noun}`}>
        <FilterForm action={adminPaths.readingSecurity} fields={securityFilters} values={filters.values} />
        <DataTable label={title} columns={accessColumns} rows={records.rows} empty={empty} />
        <Pager
          list={records}
          noun={noun}
          hrefOf={(number) => filterHref(adminPaths.readingSecurity, filters.values, number)}
        />
      </Panel>
    </>
  );
}
