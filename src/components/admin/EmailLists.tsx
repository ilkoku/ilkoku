import { deliveryMode, deliveryStatus, emailsPage, operationsPage } from "@/content/admin/emails";
import { shortDateTime } from "@/lib/format";
import { canRetryTemplate, templateLabel } from "@/lib/mail-templates";
import { retryEmailAction } from "@/server/admin/email-actions";
import type { getUnresolvedEmails } from "@/server/admin/email-operations";
import type { getEmails } from "@/server/admin/emails";

import styles from "./admin.module.css";
import { Entry, type Column, type RowOf } from "./DataTable";
import { Confirmation } from "./fields";
import { InlineForm } from "./InlineForm";
import { Badge } from "./Panel";
import request from "./request.module.css";

type EmailRow = RowOf<typeof getEmails>;

const status: Column<EmailRow> = {
  title: "Durum",
  cell: ({ status, attemptedAt }) => (
    <div className={styles.stack}>
      <Badge tone={deliveryStatus[status].tone}>{deliveryStatus[status].label}</Badge>
      <time dateTime={attemptedAt.toISOString()}>{shortDateTime(attemptedAt)}</time>
    </div>
  ),
};

const message: Column<EmailRow> = {
  title: "E-posta",
  cell: ({ subject, template, toAddress }) => <Entry title={subject} notes={[templateLabel(template), toAddress]} />,
};

export const emailColumns: Column<EmailRow>[] = [
  status,
  message,
  { title: "Düzen", cell: ({ deliveryMode: mode }) => deliveryMode[mode] },
  {
    title: "Sonuç",
    cell: ({ status, failureCode, failureMessage }) =>
      status === "failed" ? (
        <Entry title={failureCode ?? deliveryStatus.failed.label} notes={[failureMessage ?? emailsPage.noReason]} />
      ) : (
        "—"
      ),
  },
];

const { retry, stalledReason } = operationsPage;

export const unresolvedColumns: Column<RowOf<typeof getUnresolvedEmails>>[] = [
  status,
  message,
  {
    title: "Neden",
    cell: ({ status, failureMessage }) => (status === "pending" ? stalledReason : (failureMessage ?? emailsPage.noReason)),
  },
  {
    title: "İşlem",
    cell: ({ id, template }) =>
      canRetryTemplate(template) ? (
        <InlineForm action={retryEmailAction.bind(null, id)} submit={retry.submit}>
          <div className={request.fields}>
            <Confirmation>{retry.confirm}</Confirmation>
          </div>
        </InlineForm>
      ) : (
        <span className={styles.small}>{retry.fromSource}</span>
      ),
  },
];
