import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { unresolvedColumns } from "@/components/admin/EmailLists";
import { InlineForm } from "@/components/admin/InlineForm";
import { ListPage } from "@/components/admin/ListPage";
import { Badge, Facts, Notice, Panel } from "@/components/admin/Panel";
import { operationsPage as page } from "@/content/admin/emails";
import { adminPaths } from "@/content/admin/navigation";
import { pageParam, type SearchParams } from "@/lib/catalog/query";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { checkEmailsAction } from "@/server/admin/email-actions";
import { alertLimit, getOperations, getUnresolvedEmails } from "@/server/admin/email-operations";
import { hasSchedulerSecret } from "@/server/scheduler";

export const metadata = { title: page.seoTitle };

export default async function EmailOperationsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.emailOperations);
  const [operations, emails] = await Promise.all([
    getOperations(),
    getUnresolvedEmails(pageParam((await searchParams).sayfa)),
  ]);
  const { metrics, check: texts } = page;
  const { check } = operations;
  const health = page.health[operations.health];
  const moment = (date: Date | null | undefined) => (date ? shortDateTime(date) : texts.never);

  return (
    <ListPage
      path={adminPaths.emailOperations}
      page={page}
      metrics={[
        { ...metrics.lastHour, value: operations.lastHour, text: metrics.lastHour.text(alertLimit) },
        { ...metrics.stalled, value: operations.stalled },
        { ...metrics.unresolved, value: operations.unresolved },
        { ...metrics.lastAccepted, value: operations.lastAcceptedAt ? shortDateTime(operations.lastAcceptedAt) : "—" },
      ]}
      list={emails}
      columns={unresolvedColumns}
      links={<Link href={page.history.href}>{page.history.label}</Link>}
    >
      <Panel title={texts.title} action={<Badge tone={health.tone}>{health.label}</Badge>}>
        <p className={styles.text}>{texts.text}</p>
        <Facts
          items={[
            { label: texts.last, value: moment(check.lastSuccessAt) },
            { label: texts.attempt, value: moment(check.lastAttemptAt) },
            { label: texts.source, value: check.lastAttemptSource && texts.sources[check.lastAttemptSource] },
          ]}
        />
        {check.isLate ? <Notice tone="wait" text={hasSchedulerSecret() ? texts.late : texts.unscheduled} /> : null}
        <InlineForm action={checkEmailsAction} submit={texts.submit} tone="primary" />
      </Panel>
      <Notice {...page.policy} />
    </ListPage>
  );
}
