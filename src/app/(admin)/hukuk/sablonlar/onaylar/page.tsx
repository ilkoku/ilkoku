import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import contract from "@/components/admin/contracts.module.css";
import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { Confirmation, NoteField, TextField } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Notice, Panel } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import { contractPaths, templateStatus, versionText } from "@/content/admin/contracts";
import { approvalsPage as page } from "@/content/admin/legal";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getLawyerApprovals, getLegalTemplates } from "@/server/admin/legal";
import { recordLawyerApprovalAction } from "@/server/admin/legal-actions";

export const metadata = { title: page.seoTitle };

const columns: Column<Awaited<ReturnType<typeof getLawyerApprovals>>[number]>[] = [
  {
    title: "Metin",
    cell: ({ templateId, templateVersion, title }) => (
      <Entry title={title} href={`${contractPaths.templates}/${templateId}`} notes={[versionText(templateVersion)]} />
    ),
  },
  { title: "Hukukçu", cell: ({ reviewerLabel }) => reviewerLabel },
  { title: "Not", cell: ({ note }) => <p className={styles.comment}>{note}</p> },
  { title: "Kayıt", cell: ({ createdAt }) => shortDateTime(createdAt) },
];

export default async function LawyerApprovalsPage() {
  await requireAdmin(contractPaths.approvals);
  const [templates, approvals] = await Promise.all([getLegalTemplates(), getLawyerApprovals()]);
  const waiting = templates.filter(({ hasLawyer }) => !hasLawyer);
  const ready = waiting.filter(({ isPlaceholder }) => !isPlaceholder);
  const { form, list } = page;

  return (
    <>
      <PageHeading {...page} />
      <Panel title={form.title}>
        {waiting
          .filter(({ isPlaceholder }) => isPlaceholder)
          .map(({ id, title }) => (
            <Notice key={id} text={page.excluded(title)} tone="wait">
              <Link className={styles.link} href={`${contractPaths.templates}/${id}`}>
                {title}
              </Link>
            </Notice>
          ))}
        {ready.length > 0 ? (
          <div className={request.fields}>
            <InlineForm action={recordLawyerApprovalAction} submit={form.submit} tone="primary">
              <TextField label={form.lawyer} name="lawyer" minLength={3} maxLength={220} required />
              <TextField label={form.date} name="date" type="date" required />
              <NoteField label={form.note} placeholder={form.placeholder} maxLength={4000} />
              <fieldset className={contract.choices}>
                <legend>{form.templates}</legend>
                {ready.map(({ id, title, version, lifecycleStatus }) => (
                  <label key={id}>
                    <input type="checkbox" name="template" value={`${id}:${version}`} defaultChecked />
                    <span>
                      {title}
                      <small>
                        {versionText(version)} · {templateStatus[lifecycleStatus].label}
                      </small>
                    </span>
                  </label>
                ))}
              </fieldset>
              <Confirmation>{form.confirmation}</Confirmation>
            </InlineForm>
          </div>
        ) : (
          <p className={styles.empty}>{form.done}</p>
        )}
      </Panel>
      <Panel title={list.title} count={`${approvals.length} ${list.noun}`}>
        <DataTable label={list.title} columns={columns} rows={approvals} empty={list.empty} />
      </Panel>
    </>
  );
}
