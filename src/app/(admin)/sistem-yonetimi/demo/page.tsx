import styles from "@/components/admin/admin.module.css";
import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { Confirmation, TextField } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Metrics, Notice, Panel } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import { roleNames } from "@/content/account";
import { demoPage as page } from "@/content/admin/demo";
import { adminPaths } from "@/content/admin/navigation";
import { requireAdmin } from "@/server/admin/access";
import { buildDemoAction, removeDemoAction } from "@/server/admin/demo-actions";
import { demoAccounts } from "@/server/demo/cast";
import { getDemoCounts } from "@/server/demo/showcase";

export const metadata = { title: page.seoTitle };

const rows = Object.entries(demoAccounts).map(([id, account]) => ({ id, ...account }));
const columns: Column<(typeof rows)[number]>[] = [
  { title: "Hesap", cell: ({ name, email }) => <Entry title={name} notes={[email]} /> },
  { title: "Rol", cell: ({ role }) => roleNames[role] },
  { title: "Gösterdiği durum", cell: ({ scene }) => scene },
];

export default async function DemoPage() {
  await requireAdmin(adminPaths.demo);
  const counts = await getDemoCounts();
  const isBuilt = counts.accounts > 0;
  const { metrics, build, remove, accounts } = page;

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={page.title} text={page.text} />
      <Metrics
        items={[
          { label: metrics.accounts, value: counts.accounts },
          { label: metrics.works, value: counts.works },
          { label: metrics.submissions, value: counts.submissions },
        ]}
      />
      <Notice {...page.notice} />
      <div className={styles.columns}>
        <Panel title={isBuilt ? build.again : build.title}>
          <p className={styles.text}>{build.text}</p>
          <InlineForm action={buildDemoAction} submit={build.submit} tone="primary" resetOnSuccess>
            <div className={request.fields}>
              <TextField
                name="password"
                type="password"
                label={build.password}
                hint={build.hint}
                autoComplete="new-password"
                minLength={12}
                maxLength={72}
                required
                isWide
              />
            </div>
          </InlineForm>
        </Panel>
        {isBuilt ? (
          <Panel title={remove.title}>
            <p className={styles.text}>{remove.text}</p>
            <InlineForm action={removeDemoAction} submit={remove.submit} tone="danger">
              <div className={request.fields}>
                <Confirmation>{remove.confirm}</Confirmation>
              </div>
            </InlineForm>
          </Panel>
        ) : null}
      </div>
      <Panel title={accounts.title} count={rows.length}>
        <DataTable label={accounts.title} columns={columns} rows={rows} empty={accounts.empty} />
      </Panel>
    </>
  );
}
