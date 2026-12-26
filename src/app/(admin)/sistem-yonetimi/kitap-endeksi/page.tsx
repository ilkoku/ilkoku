import styles from "@/components/admin/admin.module.css";
import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Metrics, Notice, Panel, type Tone } from "@/components/admin/Panel";
import { bookIndexPage as page } from "@/content/admin/book-index";
import { adminPaths } from "@/content/admin/navigation";
import { periodNames } from "@/lib/book-index/lists";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { explainProblem, getMatchingState, getTrackedLists } from "@/server/admin/book-index";
import { collectDueAction, collectListAction, matchWaitingAction } from "@/server/admin/book-index-actions";

export const metadata = { title: page.seoTitle };

/** Elle okuma birkaç dakika sürebilir. */
export const maxDuration = 300;

const tones: Record<keyof typeof page.states, Tone> = {
  success: "good",
  no_change: "calm",
  failed: "bad",
  running: "wait",
  partial: "wait",
};

type ListRow = Awaited<ReturnType<typeof getTrackedLists>>[number];
type WaitingRow = Awaited<ReturnType<typeof getMatchingState>>["waitingBooks"][number];

const { lists, collectOne, waiting } = page;

function LastReading({ last }: Pick<ListRow, "last">) {
  if (!last) return <Badge>{lists.unread}</Badge>;
  const isFailed = last.status === "failed";

  return (
    <>
      <Badge tone={tones[last.status]}>{page.states[last.status]}</Badge>
      <Entry
        title={shortDateTime(last.startedAt)}
        notes={
          isFailed
            ? [
                explainProblem(last.errorCode),
                last.errorMessage,
                last.lastGoodAt && lists.lastGood(shortDateTime(last.lastGoodAt)),
              ]
            : [last.completedAt && lists.bookCount(last.itemsStored)]
        }
      />
    </>
  );
}

const listColumns: Column<ListRow>[] = [
  {
    title: lists.columns.list,
    cell: ({ list }) => (
      <>
        <Entry title={list.title} notes={[periodNames[list.period]]} />
        <a href={list.url} target="_blank" rel="noopener noreferrer">
          {lists.openSource}
        </a>
      </>
    ),
  },
  {
    title: lists.columns.page,
    cell: ({ list }) => (
      <Entry title={list.page ? lists.pages[list.page] : lists.noPage} notes={[list.composite && lists.composite]} />
    ),
  },
  { title: lists.columns.state, cell: LastReading },
  { title: lists.columns.next, cell: ({ nextAt }) => (nextAt && nextAt > new Date() ? shortDateTime(nextAt) : lists.soon) },
  {
    title: lists.columns.action,
    cell: ({ list }) => (
      <InlineForm action={collectListAction} submit={collectOne.submit}>
        <input type="hidden" name="list" value={list.code} />
      </InlineForm>
    ),
  },
];

const waitingColumns: Column<WaitingRow>[] = [
  {
    title: waiting.columns.book,
    cell: ({ title, authorName }) => <Entry title={title} notes={[authorName ?? waiting.noAuthor]} />,
  },
  {
    title: waiting.columns.source,
    cell: ({ source, productUrl }) => (
      <a href={productUrl} target="_blank" rel="noopener noreferrer">
        {source.name}
      </a>
    ),
  },
  { title: waiting.columns.seen, cell: ({ lastSeenAt }) => shortDateTime(lastSeenAt) },
];

export default async function BookIndexAdminPage() {
  await requireAdmin(adminPaths.bookIndex);
  const [rows, matching] = await Promise.all([getTrackedLists(), getMatchingState()]);
  const { metrics } = page;
  const failing = rows.filter(({ last }) => last?.status === "failed");
  /* İlgilenilmesi gereken listeler üstte durur. */
  const ordered = [...failing, ...rows.filter((row) => !failing.includes(row))];

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={page.title} text={page.text} />
      <Metrics
        items={[
          {
            label: metrics.healthy,
            value: rows.filter(({ last }) => last?.status === "success" || last?.status === "no_change").length,
            text: metrics.healthyNote,
          },
          { label: metrics.failing, value: failing.length },
          { label: metrics.never, value: rows.filter(({ last }) => !last).length },
          { label: metrics.books, value: matching.books, text: metrics.booksNote },
          { label: metrics.waiting, value: matching.waitingCount },
        ]}
      />
      <Notice {...page.schedule}>
        <InlineForm action={collectDueAction} submit={page.collectDue.submit} tone="primary" />
      </Notice>
      <Panel title={lists.title} count={`${rows.length} ${lists.noun}`}>
        <DataTable label={lists.title} columns={listColumns} rows={ordered} empty={lists.empty} />
      </Panel>
      <Panel title={waiting.title} count={matching.waitingCount}>
        <p className={styles.text}>{waiting.text}</p>
        {matching.waitingCount > 0 ? <InlineForm action={matchWaitingAction} submit={waiting.submit} /> : null}
        <DataTable label={waiting.title} columns={waitingColumns} rows={matching.waitingBooks} empty={waiting.empty} />
      </Panel>
    </>
  );
}
