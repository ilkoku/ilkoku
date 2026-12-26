import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import { contractPaths, templateStatus, versionText } from "@/content/admin/contracts";
import { lawyerState, legalDesk as page } from "@/content/admin/legal";
import { requireAdmin } from "@/server/admin/access";
import { getContractCounts } from "@/server/admin/contracts";
import { coreTexts, getLegalTemplates, type LegalTemplate } from "@/server/admin/legal";
import { countSentContracts, countWaitingContracts } from "@/server/admin/publishing-contracts";

export const metadata = { title: page.seoTitle };

type CoreKey = keyof typeof page.core.uses;
type CoreRow = { id: CoreKey; template: LegalTemplate | null };

const { core } = page;

const columns: Column<CoreRow>[] = [
  {
    title: core.columns.text,
    cell: ({ template }) =>
      template ? (
        <Entry
          title={template.title}
          href={`${contractPaths.templates}/${template.id}`}
          notes={[versionText(template.version)]}
        />
      ) : (
        core.missing
      ),
  },
  { title: core.columns.use, cell: ({ id }) => <p className={styles.comment}>{core.uses[id]}</p> },
  {
    title: core.columns.state,
    cell: ({ template }) => {
      if (!template) return <Badge tone="bad">{core.missing}</Badge>;
      if (template.isPlaceholder) return <Badge tone="bad">{core.placeholder}</Badge>;
      const { label, tone } = templateStatus[template.lifecycleStatus];
      return <Badge tone={tone}>{label}</Badge>;
    },
  },
  {
    title: core.columns.lawyer,
    cell: ({ template }) => {
      const { label, tone } = lawyerState[template?.hasLawyer ? "approved" : "waiting"];
      return <Badge tone={tone}>{label}</Badge>;
    },
  },
];

export default async function LegalDeskPage() {
  await requireAdmin(contractPaths.overview);
  const [templates, contracts, toPrepare, toAnswer] = await Promise.all([
    getLegalTemplates(),
    getContractCounts(),
    countWaitingContracts(),
    countSentContracts(),
  ]);
  const { waiting } = page;
  const items = [
    { ...waiting.toPrepare, count: toPrepare, href: contractPaths.publishing },
    { ...waiting.toAnswer, count: toAnswer, href: `${contractPaths.publishing}?durum=sent` },
    { ...waiting.contracts, count: contracts.waiting, href: `${contractPaths.tracking}?akis=waiting` },
    {
      ...waiting.templates,
      count: templates.filter(({ lifecycleStatus }) => lifecycleStatus === "review").length,
      href: `${contractPaths.templates}?durum=review`,
    },
    {
      ...waiting.approvals,
      count: templates.filter(({ hasLawyer, isPlaceholder }) => !hasLawyer && !isPlaceholder).length,
      href: contractPaths.approvals,
    },
  ];
  const texts = Object.entries(coreTexts(templates)) as [CoreKey, LegalTemplate | null][];

  return (
    <>
      <PageHeading {...page} />
      <Panel title={waiting.title}>
        <RecordList rows={items.map((item) => ({ ...item, id: item.label }))} empty="">
          {({ label, text, count, href }) => (
            <>
              <div className={styles.row}>
                <Link className={styles.link} href={href}>
                  {label}
                </Link>
                <Badge tone={count > 0 ? "wait" : "good"}>{count}</Badge>
              </div>
              <p>{text}</p>
            </>
          )}
        </RecordList>
      </Panel>
      <Panel title={core.title}>
        <p className={styles.text}>{core.text}</p>
        <DataTable
          label={core.title}
          columns={columns}
          rows={texts.map(([id, template]) => ({ id, template }))}
          empty={core.missing}
        />
      </Panel>
    </>
  );
}
