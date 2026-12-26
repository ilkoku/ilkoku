"use client";

import { AccountForm } from "@/components/account/AccountForm";
import { Field, TextArea } from "@/components/account/Field";
import account from "@/components/account/form.module.css";
import { submissionPage } from "@/content/publisher";
import { publishersPage } from "@/content/publishers";
import type { SavedPlan } from "@/lib/publisher/types";
import { savePlanAction } from "@/server/publisher/actions";

import styles from "./publisher.module.css";

type ChoiceProps = { label: string; name: string; value?: string; options: Record<string, string> };

const Choice = ({ label, name, value, options }: ChoiceProps) => (
  <label className={account.field}>
    <span>{label}</span>
    <select name={name} defaultValue={value}>
      {Object.entries(options).map(([option, text]) => (
        <option key={option} value={option}>
          {text}
        </option>
      ))}
    </select>
  </label>
);

export function PlanForm({ submissionId, plan }: { submissionId: string; plan: SavedPlan | null }) {
  const { fields, submit } = submissionPage.plan;

  return (
    <AccountForm action={savePlanAction.bind(null, submissionId)} submit={submit}>
      <input type="hidden" name="seen" value={plan?.updatedAt.toISOString() ?? ""} />
      <div className={styles.pairs}>
        <Choice label={fields.status} name="status" value={plan?.status} options={publishersPage.plan} />
        <Field
          label={fields.date}
          name="targetPublicationDate"
          type="date"
          defaultValue={plan?.targetPublicationDate?.toISOString().slice(0, 10)}
        />
        <Field label={fields.isbn} name="isbn" maxLength={32} defaultValue={plan?.isbn ?? ""} />
        <Field label={fields.printRun} name="printRun" type="number" min={1} defaultValue={plan?.printRun ?? ""} />
        <Choice label={fields.cover} name="coverStatus" value={plan?.coverStatus} options={publishersPage.task} />
        <Choice label={fields.layout} name="layoutStatus" value={plan?.layoutStatus} options={publishersPage.task} />
      </div>
      <TextArea label={fields.notes} name="notes" maxLength={5000} defaultValue={plan?.notes ?? ""} />
    </AccountForm>
  );
}
