import Link from "next/link";
import packageInfo from "next/package.json";

import styles from "@/components/admin/admin.module.css";
import { DataTable, type Column } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Facts, Metrics, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import { adminPaths } from "@/content/admin/navigation";
import { systemPage as page } from "@/content/admin/system";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getOperations } from "@/server/admin/email-operations";
import { getReadiness } from "@/server/admin/settings";
import { getLastJobs, getSystem } from "@/server/admin/system";

export const metadata = { title: page.seoTitle };

const megabytes = (bytes: number) => `${(bytes / 1024 / 1024).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB`;

function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const [days, hours] = [Math.floor(minutes / 1440), Math.floor(minutes / 60) % 24];
  return days > 0 ? `${days} gün ${hours} saat` : hours > 0 ? `${hours} saat ${minutes % 60} dk` : `${minutes} dk`;
}

type System = Awaited<ReturnType<typeof getSystem>>;

const tableColumns: Column<System["largestTables"][number]>[] = [
  { title: page.tables.name, cell: ({ id }) => <span className={styles.code}>{id}</span> },
  { title: page.tables.rows, cell: ({ rows }) => rows.toLocaleString("tr-TR") },
  { title: page.tables.size, cell: ({ bytes }) => megabytes(bytes) },
];

const { jobs } = page;

const jobColumns: Column<{ id: string; title: string; when: string; last: Date | null }>[] = [
  { title: jobs.columns.job, cell: ({ title }) => <strong>{title}</strong> },
  { title: jobs.columns.when, cell: ({ when }) => when },
  { title: jobs.columns.last, cell: ({ last }) => (last ? shortDateTime(last) : jobs.never) },
];

async function getChecks({ migrations }: System) {
  const { schema, mail, settings, search, checkout } = page.checks;
  const readiness = getReadiness();
  const { health } = await getOperations();

  const mailState = health === "act" ? "bad" : health === "good" && readiness.mail ? "good" : "wait";
  const settingsState = readiness.address && readiness.reading ? "good" : "wait";
  const searchState = process.env.NEXT_PUBLIC_NOINDEX === "1" ? "wait" : "good";
  const checkoutState = process.env.COMMERCE_CHECKOUT_ENABLED === "true" ? "good" : "wait";
  return [
    {
      title: schema.title,
      state: migrations.state,
      text: migrations.state === "good" ? schema.good(migrations.applied) : schema[migrations.state],
    },
    { title: mail.title, state: mailState, text: mail[mailState], href: adminPaths.emailOperations },
    { title: settings.title, state: settingsState, text: settings[settingsState], href: adminPaths.settings },
    { title: search.title, state: searchState, text: search[searchState], href: adminPaths.seo },
    { title: checkout.title, state: checkoutState, text: checkout[checkoutState], href: adminPaths.sales },
  ] as const;
}

export default async function SystemPage() {
  await requireAdmin(adminPaths.systemStatus);
  const system = await getSystem();
  const checks = await getChecks(system);
  const lastJobs = await getLastJobs();
  const jobRows = (Object.keys(lastJobs) as (keyof typeof lastJobs)[]).map((id) => ({
    id,
    ...jobs.names[id],
    last: lastJobs[id],
  }));
  const { metrics, runtime, tables } = page;

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={page.title} text={page.text} />
      <Metrics
        items={[
          { ...metrics.response, value: `${system.responseTime} ms` },
          { ...metrics.size, value: megabytes(system.databaseSize) },
          { ...metrics.memory, value: megabytes(system.memory) },
          { ...metrics.uptime, value: duration(system.uptime) },
        ]}
      />
      <Panel title={page.checks.title}>
        <RecordList rows={checks.map((check) => ({ id: check.title, ...check }))} empty="">
          {({ title, state, text, ...check }) => (
            <>
              <div className={styles.row}>
                <strong>{title}</strong>
                <Badge tone={page.states[state].tone}>{page.states[state].label}</Badge>
                {"href" in check ? (
                  <Link className={styles.link} href={check.href}>
                    {page.open}
                  </Link>
                ) : null}
              </div>
              <span>{text}</span>
            </>
          )}
        </RecordList>
      </Panel>
      <Panel title={jobs.title}>
        <p className={styles.text}>{jobs.text}</p>
        <DataTable label={jobs.title} columns={jobColumns} rows={jobRows} empty="" />
      </Panel>
      <Panel title={runtime.title}>
        <Facts
          items={[
            {
              label: runtime.environment,
              value: process.env.NODE_ENV === "production" ? runtime.production : runtime.development,
            },
            { label: runtime.next, value: packageInfo.version },
            { label: runtime.node, value: process.version },
            { label: runtime.database, value: system.databaseVersion },
          ]}
        />
      </Panel>
      <Panel title={tables.title} count={`${system.largestTables.length} ${tables.noun}`}>
        <DataTable label={tables.title} columns={tableColumns} rows={system.largestTables} empty={tables.empty} />
      </Panel>
    </>
  );
}
