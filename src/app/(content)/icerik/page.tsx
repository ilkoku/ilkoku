import Link from "next/link";

import { DataTable, Entry, type Column, type RowOf } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Metrics, Panel } from "@/components/admin/Panel";
import styles from "@/components/content-desk/desk.module.css";
import { contentHome, contentPaths, textPath } from "@/content/cms/navigation";
import { overview as page } from "@/content/cms/pages";
import { shortDateTime } from "@/lib/format";
import { requireContentRights } from "@/server/content/access";
import { getCustomPages, getHistory } from "@/server/content/history";
import { countNewMessages } from "@/server/content/messages";
import { describeText, getTextStates, groupNames, textEntries, type TextGroupId } from "@/server/content/text-list";

export const metadata = { title: page.seoTitle };

const recentColumns: Column<RowOf<typeof getHistory>>[] = [
  { title: page.columns.text, cell: ({ text }) => <Entry title={text.label} href={textPath(text.id)} /> },
  { title: page.columns.by, cell: ({ createdBy }) => createdBy?.fullName ?? page.unknown },
  { title: page.columns.date, cell: ({ createdAt }) => <time>{shortDateTime(createdAt)}</time> },
];

export default async function ContentOverviewPage() {
  const { canPublish } = await requireContentRights(contentHome);
  const states = await getTextStates();
  const [customPages, newMessages, recent] = [await getCustomPages(), await countNewMessages(), await getHistory(1, 6)];

  const titles = new Map(customPages.map(({ slug, title }) => [`sayfa:${slug}`, title]));
  const drafts = [...states].flatMap(([id, state]) =>
    state.draftAt ? [{ ...describeText(id, titles.get(id) ?? id), ...state, draftAt: state.draftAt }] : [],
  );
  const draftColumns: Column<(typeof drafts)[number]>[] = [
    { title: page.columns.text, cell: ({ id, label }) => <Entry title={label} href={textPath(id)} /> },
    {
      title: page.columns.state,
      cell: ({ publishAt }) =>
        publishAt ? <Badge tone="calm">{`${page.schedule}: ${shortDateTime(publishAt)}`}</Badge> : <Badge tone="wait">{page.waiting}</Badge>,
    },
    { title: page.columns.by, cell: ({ draftBy }) => draftBy ?? page.unknown },
    { title: page.columns.date, cell: ({ draftAt }) => <time>{shortDateTime(draftAt)}</time> },
  ];

  const groups = Object.entries(groupNames).filter(([group]) => group !== "custom") as [TextGroupId, string][];

  return (
    <>
      <PageHeading {...page} />
      <Metrics
        items={[
          { label: page.metrics.drafts, value: drafts.length },
          { label: page.metrics.changed, value: [...states.values()].filter(({ publishedAt }) => publishedAt).length },
          { label: page.metrics.pages, value: customPages.filter(({ status }) => status === "published").length },
          ...(canPublish ? [{ label: page.metrics.messages, value: newMessages }] : []),
        ]}
      />
      <Panel title={page.start.title}>
        <ul className={styles.groups}>
          {groups.map(([group, name]) => (
            <li key={group}>
              <Link href={`${contentPaths.texts}#${group}`}>
                <strong>{name}</strong>
                <span>{textEntries.filter((entry) => entry.group === group).length} metin</span>
              </Link>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title={page.drafts.title} count={drafts.length}>
        <DataTable label={page.drafts.title} columns={draftColumns} rows={drafts} empty={page.drafts.empty} />
      </Panel>
      <Panel title={page.recent.title} action={<Link href={contentPaths.history}>{page.recent.all}</Link>}>
        <DataTable label={page.recent.title} columns={recentColumns} rows={recent.rows} empty={page.recent.empty} />
      </Panel>
    </>
  );
}
