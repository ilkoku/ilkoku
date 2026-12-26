import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { requestColumns, submissionColumns } from "@/components/admin/ApplicationLists";
import { DataTable } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import { applicationsPage as page } from "@/content/admin/applications";
import { adminPaths } from "@/content/admin/navigation";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { getLatestRequests, getLatestSubmissions } from "@/server/admin/role-requests";

export const metadata = { title: page.seoTitle };

type Tab = keyof typeof page.tabs;
const isTab = (value: unknown): value is Tab => typeof value === "string" && Object.hasOwn(page.tabs, value);
const roleOf = { rol: undefined, editor: "editor", yayinevi: "publisher" } as const;

async function Records({ tab }: { tab: Tab }) {
  const list = { label: page.tabs[tab], empty: page.empty };
  return tab === "eser" ? (
    <DataTable {...list} columns={submissionColumns} rows={await getLatestSubmissions()} />
  ) : (
    <DataTable {...list} columns={requestColumns} rows={await getLatestRequests(roleOf[tab])} />
  );
}

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.applications);
  const { sekme } = await searchParams;
  const active = isTab(sekme) ? sekme : "rol";

  return (
    <>
      <PageHeading {...page}>
        <Link href={adminPaths.roles} className={styles.primary}>
          {page.decide}
        </Link>
      </PageHeading>
      <nav className={styles.tabs} aria-label="Başvuru türleri">
        {Object.entries(page.tabs).map(([tab, label]) => (
          <Link
            key={tab}
            href={`${adminPaths.applications}?sekme=${tab}`}
            aria-current={tab === active ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Panel title={page.tabs[active]}>
        <Records tab={active} />
      </Panel>
    </>
  );
}
