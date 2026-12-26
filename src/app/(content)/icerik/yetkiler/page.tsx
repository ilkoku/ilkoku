import { DataTable, Person, type Column } from "@/components/admin/DataTable";
import { SelectField, TextField, toOptions } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Panel } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import { contentPaths } from "@/content/cms/navigation";
import { accessPage as page, overview } from "@/content/cms/pages";
import { shortDate } from "@/lib/format";
import { requireContentAdmin } from "@/server/content/access";
import { grantAccessAction, revokeAccessAction } from "@/server/content/actions";
import { getContentTeam } from "@/server/content/team";

export const metadata = { title: page.seoTitle };

const columns: Column<Awaited<ReturnType<typeof getContentTeam>>[number]>[] = [
  { title: page.columns.person, cell: ({ user }) => <Person name={user.fullName} email={user.email} /> },
  {
    title: page.columns.level,
    cell: ({ active, canPublish, revokedAt }) =>
      active ? (
        <Badge tone={canPublish ? "good" : "calm"}>{page.levels[canPublish ? "publish" : "draft"]}</Badge>
      ) : (
        <Badge>{revokedAt ? page.revoked(shortDate(revokedAt)) : overview.unknown}</Badge>
      ),
  },
  {
    title: page.columns.granted,
    cell: ({ grantedBy, grantedAt }) => (
      <Person name={grantedBy?.fullName ?? overview.unknown} note={shortDate(grantedAt)} />
    ),
  },
  {
    title: page.columns.action,
    cell: ({ id, active }) =>
      active ? (
        <InlineForm action={revokeAccessAction} submit={page.revoke} tone="danger">
          <input type="hidden" name="access" value={id} />
        </InlineForm>
      ) : null,
  },
];

export default async function AccessPage() {
  await requireContentAdmin(contentPaths.access);
  const team = await getContentTeam();

  return (
    <>
      <PageHeading {...page} />
      <Panel title={page.create}>
        <div className={request.fields}>
          <InlineForm action={grantAccessAction} submit={page.submit} tone="primary" resetOnSuccess>
            <TextField label={page.email} name="email" type="email" maxLength={190} required />
            <SelectField label={page.level} name="level" options={toOptions(page.levels)} />
          </InlineForm>
        </div>
      </Panel>
      <Panel title={page.list} count={team.length}>
        <DataTable label={page.list} columns={columns} rows={team} empty={page.empty} />
      </Panel>
    </>
  );
}
