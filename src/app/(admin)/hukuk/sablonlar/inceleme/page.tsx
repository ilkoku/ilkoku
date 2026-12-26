import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Metrics, Panel } from "@/components/admin/Panel";
import { ReviewNotes } from "@/components/admin/ReviewNotes";
import { templateReviews } from "@/content/admin/contract-review";
import { contractPaths, reviewPage as page, targetRole, templateStatus, versionText } from "@/content/admin/contracts";
import { requireAdmin } from "@/server/admin/access";
import { getWorkingTemplates } from "@/server/admin/contract-templates";

export const metadata = { title: page.seoTitle };

const columns: Column<Awaited<ReturnType<typeof getWorkingTemplates>>[number]>[] = [
  {
    title: "Şablon",
    cell: ({ id, title, version, targetRole: role }) => (
      <Entry
        title={title}
        href={`${contractPaths.templates}/${id}`}
        notes={[`${versionText(version)} · ${targetRole[role]}`]}
      />
    ),
  },
  {
    title: "Durum",
    cell: ({ lifecycleStatus }) => {
      const { label, tone } = templateStatus[lifecycleStatus];
      return <Badge tone={tone}>{label}</Badge>;
    },
  },
  {
    title: "Özet",
    cell: ({ code }) => <p className={styles.comment}>{templateReviews[code]?.summary ?? page.noReview}</p>,
  },
  {
    title: "İnceleme notları",
    cell: ({ code }) => (
      <details className={styles.details}>
        <summary>{page.notes}</summary>
        <ReviewNotes code={code} />
      </details>
    ),
  },
];

export default async function ContractReviewPage() {
  await requireAdmin(contractPaths.review);
  const templates = await getWorkingTemplates();
  const reviews = templates.flatMap(({ code }) => templateReviews[code] ?? []);
  const { metrics, list } = page;

  return (
    <>
      <PageHeading {...page}>
        <Link href={contractPaths.legal}>{page.legalLink}</Link>
      </PageHeading>
      <Metrics
        items={[
          { label: metrics.templates, value: templates.length },
          { label: metrics.questions, value: reviews.reduce((sum, { legal }) => sum + legal.length, 0) },
          { label: metrics.decisions, value: reviews.reduce((sum, { decisions }) => sum + decisions.length, 0) },
          { label: metrics.active, value: templates.filter(({ active }) => active).length },
        ]}
      />
      <Panel title={list.title} count={templates.length}>
        <DataTable label={list.title} columns={columns} rows={templates} empty={list.empty} />
      </Panel>
    </>
  );
}
