import styles from "@/components/admin/admin.module.css";
import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Metrics, Notice, Panel } from "@/components/admin/Panel";
import { sourceDraftUses } from "@/content/admin/contract-review";
import { contractPaths, sourcesPage as page, targetRole, templateStatus } from "@/content/admin/contracts";
import { requireAdmin } from "@/server/admin/access";
import { getSourceDrafts } from "@/server/admin/contract-templates";

export const metadata = { title: page.seoTitle };

const columns: Column<Awaited<ReturnType<typeof getSourceDrafts>>[number]>[] = [
  {
    title: "Taslak",
    cell: ({ id, title, targetRole: role }) => (
      <Entry title={title} href={`${contractPaths.templates}/${id}`} notes={[targetRole[role]]} />
    ),
  },
  { title: "Ne zaman", cell: ({ code }) => <p className={styles.comment}>{sourceDraftUses[code]?.trigger ?? "—"}</p> },
  { title: "Neden", cell: ({ code }) => <p className={styles.comment}>{sourceDraftUses[code]?.reason ?? "—"}</p> },
  {
    title: "Çalışma kopyası",
    cell: ({ copy }) => {
      const { label, tone } = copy ? templateStatus[copy.lifecycleStatus] : ({ label: page.noCopy, tone: "plain" } as const);
      return <Badge tone={tone}>{label}</Badge>;
    },
  },
];

export default async function SourceDraftsPage() {
  await requireAdmin(contractPaths.sources);
  const drafts = await getSourceDrafts();
  const { metrics, list } = page;

  return (
    <>
      <PageHeading {...page} />
      <Metrics
        items={[
          { label: metrics.total, value: drafts.length },
          { label: metrics.converted, value: drafts.filter(({ copy }) => copy).length },
          { label: metrics.active, value: drafts.filter(({ copy }) => copy?.lifecycleStatus === "active").length },
        ]}
      />
      <Notice text={page.notice} />
      <Panel title={list.title} count={drafts.length}>
        <DataTable label={list.title} columns={columns} rows={drafts} empty={list.empty} />
      </Panel>
    </>
  );
}
