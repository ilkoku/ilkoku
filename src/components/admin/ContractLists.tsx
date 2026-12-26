import Link from "next/link";

import {
  contractPaths,
  sentStatus,
  targetRole,
  templatePage,
  templatesPage,
  templateStatus,
  trackingPage as page,
  versionText,
} from "@/content/admin/contracts";
import type { TargetRole } from "@/lib/contracts/templates";
import { shortDateTime } from "@/lib/format";
import type { getTemplates } from "@/server/admin/contract-templates";
import type { ContractRow } from "@/server/admin/contracts";

import styles from "./admin.module.css";
import { Entry, Person, type Column, type RowOf } from "./DataTable";
import { Badge } from "./Panel";

const roleLabel = (role: string) => targetRole[role as TargetRole];

export const contractColumns: Column<ContractRow>[] = [
  {
    title: "Sözleşme",
    cell: ({ id, title, version, isRegistration }) => (
      <Entry
        title={title}
        href={`${contractPaths.contracts}/${id}`}
        notes={[versionText(version), isRegistration && page.sources.registration]}
      />
    ),
  },
  {
    title: "Kullanıcı",
    cell: ({ recipient, role }) =>
      recipient ? <Person name={recipient.name} email={recipient.email} note={roleLabel(role)} /> : "—",
  },
  { title: "Eser", cell: ({ work }) => work ?? "—" },
  {
    title: "Durum",
    cell: ({ status, waitingDays }) => (
      <div className={styles.stack}>
        <Badge tone={sentStatus[status].tone}>{sentStatus[status].label}</Badge>
        {waitingDays === null ? null : <small>{page.waiting(waitingDays)}</small>}
      </div>
    ),
  },
  { title: "Son işlem", cell: ({ updatedAt }) => shortDateTime(updatedAt) },
];

export const trackingColumns: Column<ContractRow>[] = [
  ...contractColumns,
  {
    title: "Görüntülenme",
    cell: ({ viewedAt, waitingDays }) => (viewedAt ? shortDateTime(viewedAt) : waitingDays === null ? "—" : page.unopened),
  },
  {
    title: "Son hatırlatma",
    cell: ({ reminder }) =>
      reminder ? <Entry title={shortDateTime(reminder.lastAt)} notes={[page.reminders(reminder.count)]} /> : "—",
  },
];

export const templateColumns: Column<RowOf<typeof getTemplates>>[] = [
  {
    title: "Şablon",
    cell: ({ id, title, description }) => (
      <Entry title={title} href={`${contractPaths.templates}/${id}`} notes={[description ?? templatesPage.noDescription]} />
    ),
  },
  {
    title: "Durum",
    cell: ({ lifecycleStatus }) => {
      const { label, tone } = templateStatus[lifecycleStatus];
      return <Badge tone={tone}>{label}</Badge>;
    },
  },
  { title: "Hedef rol", cell: ({ targetRole: role }) => targetRole[role] },
  { title: "Sürüm", cell: ({ version }) => version },
  {
    title: "Kod",
    cell: ({ code, sourceTemplateId }) => (
      <div className={styles.stack}>
        <span className={styles.code}>{code}</span>
        {sourceTemplateId ? (
          <Link className={styles.link} href={`${contractPaths.templates}/${sourceTemplateId}`}>
            {templatePage.source.eyebrow}
          </Link>
        ) : null}
      </div>
    ),
  },
  { title: "Son güncelleme", cell: ({ updatedAt }) => shortDateTime(updatedAt) },
];
