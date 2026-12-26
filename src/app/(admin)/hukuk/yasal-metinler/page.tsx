import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import { contractPaths } from "@/content/admin/contracts";
import { siteTextsPage as page } from "@/content/admin/legal";
import { textPath } from "@/content/cms/navigation";
import { legalDocuments } from "@/content/legal";
import { membershipAgreement } from "@/content/membership-agreement";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getTextStates } from "@/server/content/text-list";

export const metadata = { title: page.seoTitle };

type Row = { id: string; title: string; path: string; note?: string; updated: string; textId?: string };

const columns: Column<Row>[] = [
  { title: page.columns.text, cell: ({ title, path, note }) => <Entry title={title} href={path} notes={[path, note]} /> },
  { title: page.columns.updated, cell: ({ updated }) => updated },
  {
    title: page.columns.action,
    cell: ({ textId }) => (
      <Link className={styles.link} href={textId ? textPath(textId) : contractPaths.templates}>
        {textId ? page.edit : "Şablonlar"}
      </Link>
    ),
  },
];

export default async function SiteTextsPage() {
  await requireAdmin(contractPaths.siteTexts);
  const states = await getTextStates();
  const rows: Row[] = [
    {
      id: "membership",
      title: membershipAgreement.title,
      path: membershipAgreement.path,
      note: page.membership,
      updated: `Sürüm ${membershipAgreement.version}`,
    },
    ...Object.entries(legalDocuments).map(([slug, { title, updatedAt }]) => {
      const textId = `legal:${slug}`;
      const changedAt = states.get(textId)?.publishedAt;
      return {
        id: slug,
        title,
        path: `/yasal/${slug}`,
        note: changedAt ? page.changed : undefined,
        updated: changedAt ? shortDateTime(changedAt) : updatedAt,
        textId,
      };
    }),
  ];

  return (
    <>
      <PageHeading {...page} />
      <Panel title={page.list.title} count={rows.length}>
        <DataTable label={page.list.title} columns={columns} rows={rows} empty={page.list.empty} />
      </Panel>
    </>
  );
}
