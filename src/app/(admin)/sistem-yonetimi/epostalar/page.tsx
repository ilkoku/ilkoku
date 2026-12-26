import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { emailColumns } from "@/components/admin/EmailLists";
import { InlineForm } from "@/components/admin/InlineForm";
import { ListPage } from "@/components/admin/ListPage";
import { Facts, Notice, Panel } from "@/components/admin/Panel";
import { deliveryMode, emailFilters, emailsPage as page } from "@/content/admin/emails";
import { adminPaths } from "@/content/admin/navigation";
import { readFilterValues } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { sendTestEmailAction } from "@/server/admin/email-actions";
import { countEmails, getEmails } from "@/server/admin/emails";
import { getReadiness } from "@/server/admin/settings";
import { mailSettings } from "@/server/mail/send";

export const metadata = { title: page.seoTitle };

export default async function EmailsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { email } = await requireAdmin(adminPaths.emails);
  const { values, page: number } = readFilterValues(emailFilters, await searchParams);
  const [counts, emails] = await Promise.all([countEmails(), getEmails(values, number)]);
  const { metrics, settings, test } = page;

  return (
    <ListPage
      path={adminPaths.emails}
      page={page}
      metrics={[
        { ...metrics.total, value: counts.total },
        { ...metrics.sent, value: counts.sent },
        { ...metrics.failed, value: counts.failed },
        { ...metrics.pending, value: counts.pending },
      ]}
      filters={{ fields: emailFilters, values }}
      list={emails}
      columns={emailColumns}
      links={<Link href={adminPaths.emailOperations}>{page.operations}</Link>}
    >
      <div className={styles.columns}>
        <Panel title={settings.title}>
          <Facts
            items={[
              { label: settings.mode, value: deliveryMode[mailSettings.isLive ? "smtp" : "local"] },
              { label: settings.sender, value: mailSettings.sender },
              { label: settings.replyTo, value: mailSettings.replyTo },
              { label: settings.server, value: getReadiness().mailServer ? settings.ready : settings.missing },
            ]}
          />
          <p className={styles.text}>{settings.text}</p>
        </Panel>
        <Panel title={test.title}>
          <p className={styles.text}>{test.text(email)}</p>
          <InlineForm action={sendTestEmailAction} submit={test.submit} tone="primary" />
        </Panel>
      </div>
      <Notice {...page.privacy} />
    </ListPage>
  );
}
