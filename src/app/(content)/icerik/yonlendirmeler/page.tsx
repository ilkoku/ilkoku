import { DataTable, type Column } from "@/components/admin/DataTable";
import { TextField } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import { contentPaths } from "@/content/cms/navigation";
import { overview, redirectsPage as page } from "@/content/cms/pages";
import { requireContentAdmin } from "@/server/content/access";
import { removeRedirectAction, saveRedirectAction } from "@/server/content/actions";
import { getRedirects } from "@/server/content/redirects";

export const metadata = { title: page.seoTitle };

const columns: Column<Awaited<ReturnType<typeof getRedirects>>[number]>[] = [
  { title: page.columns.source, cell: ({ source }) => source },
  { title: page.columns.target, cell: ({ target }) => <a href={target}>{target}</a> },
  { title: page.columns.by, cell: ({ by }) => by ?? overview.unknown },
  {
    title: page.columns.action,
    cell: ({ id }) => (
      <InlineForm action={removeRedirectAction} submit={page.remove}>
        <input type="hidden" name="redirect" value={id} />
      </InlineForm>
    ),
  },
];

export default async function RedirectsPage() {
  await requireContentAdmin(contentPaths.redirects);
  const redirects = await getRedirects();

  return (
    <>
      <PageHeading {...page} />
      <Panel title={page.create}>
        <div className={request.fields}>
          <InlineForm action={saveRedirectAction} submit={page.submit} tone="primary" resetOnSuccess>
            <TextField label={page.source} hint={page.hint} name="source" maxLength={150} required />
            <TextField label={page.target} name="target" maxLength={150} required />
          </InlineForm>
        </div>
      </Panel>
      <Panel title={page.list} count={redirects.length}>
        <DataTable label={page.list} columns={columns} rows={redirects} empty={page.empty} />
      </Panel>
    </>
  );
}
