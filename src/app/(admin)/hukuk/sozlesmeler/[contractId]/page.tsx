import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/admin/admin.module.css";
import contractStyles from "@/components/admin/contracts.module.css";
import { Confirmation, NoteField } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Facts, Notice, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import request from "@/components/admin/request.module.css";
import { ContractText } from "@/components/contracts/ContractText";
import {
  contractEvents,
  contractPaths,
  sentContractPage as page,
  sentStatus,
  targetRole,
  trackingPage,
  versionText,
} from "@/content/admin/contracts";
import type { TargetRole } from "@/lib/contracts/templates";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { cancelContractAction, remindContractAction } from "@/server/admin/contract-actions";
import { getSentContract } from "@/server/admin/contracts";
import { idField } from "@/server/form";

export const metadata = { title: page.seoTitle };

const dateOrNull = (date: Date | null) => date && shortDateTime(date);

function OpenActions({ id }: { id: string }) {
  const { reminder, cancel } = page;
  return (
    <div className={styles.columns}>
      <Panel title={reminder.title}>
        <p className={styles.text}>{reminder.text}</p>
        <div className={request.fields}>
          <InlineForm action={remindContractAction.bind(null, id)} submit={reminder.submit} tone="primary" resetOnSuccess>
            <Confirmation>{reminder.confirmation}</Confirmation>
          </InlineForm>
        </div>
      </Panel>
      <Panel title={cancel.title}>
        <p className={styles.text}>{cancel.text}</p>
        <div className={request.fields}>
          <InlineForm action={cancelContractAction.bind(null, id)} submit={cancel.submit} tone="danger">
            <NoteField label={cancel.reason} maxLength={1000} />
            <Confirmation>{cancel.confirmation}</Confirmation>
          </InlineForm>
        </div>
      </Panel>
    </div>
  );
}

export default async function SentContractPage({ params }: { params: Promise<{ contractId: string }> }) {
  const { contractId } = await params;
  await requireAdmin(`${contractPaths.contracts}/${contractId}`);
  const contract = idField.safeParse(contractId).success ? await getSentContract(contractId) : null;
  if (!contract) notFound();

  const { facts, history } = page;
  const { label, tone } = sentStatus[contract.status];
  const { recipient } = contract;

  return (
    <>
      <PageHeading
        eyebrow={page.eyebrow}
        title={contract.title}
        text={recipient ? `${recipient.name} · ${recipient.email}` : undefined}
      >
        <Badge tone={tone}>{label}</Badge>
        <Link href={contractPaths.tracking}>{page.back}</Link>
      </PageHeading>
      <Facts
        items={[
          { label: facts.source, value: trackingPage.sources[contract.isRegistration ? "registration" : "manual"] },
          {
            label: facts.template,
            value: (
              <Link className={styles.link} href={`${contractPaths.templates}/${contract.templateId}`}>
                {versionText(contract.version)}
              </Link>
            ),
          },
          { label: facts.role, value: targetRole[contract.role as TargetRole] },
          { label: facts.work, value: contract.work },
          { label: facts.sentBy, value: contract.sentBy },
          { label: facts.sentAt, value: dateOrNull(contract.sentAt) },
          { label: facts.viewedAt, value: dateOrNull(contract.viewedAt) },
          { label: facts.respondedAt, value: dateOrNull(contract.respondedAt) },
        ]}
      />
      {contract.adminNote ? <Notice title={page.adminNote} text={contract.adminNote} /> : null}
      {contract.responseNote ? <Notice title={page.responseNote} text={contract.responseNote} tone="calm" /> : null}
      {contract.isOpen ? <OpenActions id={contract.id} /> : null}
      <Panel {...page.document}>
        <div className={contractStyles.document}>
          <ContractText text={contract.body} />
        </div>
      </Panel>
      <Panel eyebrow={history.eyebrow} title={history.title} count={contract.events.length}>
        <RecordList rows={contract.events} empty={history.empty}>
          {({ eventType, actor, reason, createdAt }) => (
            <>
              <div className={styles.row}>
                <strong>{contractEvents[eventType] ?? eventType}</strong>
                <time dateTime={createdAt.toISOString()}>{shortDateTime(createdAt)}</time>
              </div>
              {reason ? (
                <p>
                  {history.reason}: {reason}
                </p>
              ) : null}
              <small>{actor ?? history.system}</small>
            </>
          )}
        </RecordList>
      </Panel>
    </>
  );
}
