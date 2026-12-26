import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { TextField } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Panel, type Tone } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import { contentPaths, textPath } from "@/content/cms/navigation";
import { pagesPage as page } from "@/content/cms/pages";
import { shortDateTime } from "@/lib/format";
import { requireContentRights } from "@/server/content/access";
import { getCustomPages } from "@/server/content/history";
import { createPageAction } from "@/server/content/text-actions";
import { customPageId, getTextStates } from "@/server/content/text-list";

export const metadata = { title: page.seoTitle };

const tones: Record<keyof typeof page.states, Tone> = { draft: "wait", published: "good", archived: "plain" };

export default async function CustomPagesPage() {
  await requireContentRights(contentPaths.pages);
  const pages = await getCustomPages();
  const states = await getTextStates();

  const columns: Column<(typeof pages)[number]>[] = [
    {
      title: page.columns.page,
      cell: ({ slug, title }) => <Entry title={title} href={textPath(customPageId(slug))} notes={[`/${slug}`]} />,
    },
    {
      title: page.columns.state,
      cell: ({ slug, status }) => (
        <>
          <Badge tone={tones[status]}>{page.states[status]}</Badge>{" "}
          {status === "published" && states.get(customPageId(slug))?.draftAt ? (
            <Badge tone="wait">{page.hasDraft}</Badge>
          ) : null}
        </>
      ),
    },
    { title: page.columns.date, cell: ({ updatedAt }) => <time>{shortDateTime(updatedAt)}</time> },
  ];

  return (
    <>
      <PageHeading {...page} />
      <Panel title={page.create.title}>
        <div className={request.fields}>
          <InlineForm action={createPageAction} submit={page.create.submit} tone="primary">
            <TextField label={page.create.name} name="title" maxLength={200} required />
            <TextField label={page.create.slug} hint={page.create.slugHint} name="slug" maxLength={80} required />
          </InlineForm>
        </div>
      </Panel>
      <Panel title={page.list} count={pages.length}>
        <DataTable label={page.list} columns={columns} rows={pages} empty={page.empty} />
      </Panel>
    </>
  );
}
