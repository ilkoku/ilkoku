import { roleNames } from "@/content/account";
import { teamPage } from "@/content/admin/applications";
import { permissionLabels, teamPage as publisherTeam, roleLabels } from "@/content/publisher";
import { shortDateTime } from "@/lib/format";
import { customPermissionsOf, type Seat } from "@/lib/publisher/permissions";
import type { getPublisherTeam } from "@/server/admin/publishers";
import { authorName } from "@/server/reader/visible";

import styles from "./admin.module.css";
import { Person, type Column } from "./DataTable";
import { Badge, type Tone } from "./Panel";

type Team = NonNullable<Awaited<ReturnType<typeof getPublisherTeam>>>;

function Permissions({ seat }: { seat: Seat }) {
  const permissions = customPermissionsOf(seat);
  return permissions.length > 0 ? (
    <details className={styles.details}>
      <summary>{permissions.length} yetki</summary>
      <ul className={styles.stack}>
        {permissions.map((key) => (
          <li key={key}>{permissionLabels[key]}</li>
        ))}
      </ul>
    </details>
  ) : (
    teamPage.noPermission
  );
}

export const memberColumns: Column<Team["members"][number]>[] = [
  {
    title: "Kullanıcı",
    cell: ({ user }) => (
      <Person name={authorName(user)} email={user.email} note={`${user.publicId} · ${roleNames[user.role]} hesabı`} />
    ),
  },
  { title: "Ekip rolü", cell: ({ role }) => <strong>{roleLabels[role]}</strong> },
  {
    title: "Durum",
    cell: ({ active, user }) =>
      active && user.status === "active" ? <Badge tone="good">Aktif</Badge> : <Badge tone="bad">Pasif</Badge>,
  },
  { title: "Kişiye özel yetkiler", cell: (member) => <Permissions seat={member} /> },
  {
    title: "Üyelik tarihi",
    cell: ({ createdAt }) => <time dateTime={createdAt.toISOString()}>{shortDateTime(createdAt)}</time>,
  },
];

const invitationTone: Record<Team["invitations"][number]["status"], Tone> = {
  pending: "wait",
  accepted: "good",
  declined: "bad",
  cancelled: "plain",
  expired: "plain",
};

export const invitationColumns: Column<Team["invitations"][number]>[] = [
  {
    title: "Alıcı",
    cell: ({ invitedEmail, acceptedBy }) => (
      <Person name={invitedEmail} note={acceptedBy ? `Kabul eden: ${authorName(acceptedBy)}` : undefined} />
    ),
  },
  { title: "Rol", cell: ({ role }) => roleLabels[role] },
  {
    title: "Durum",
    cell: ({ status }) => <Badge tone={invitationTone[status]}>{publisherTeam.invitations.status[status]}</Badge>,
  },
  { title: "Yetkiler", cell: (invitation) => <Permissions seat={invitation} /> },
  { title: "Davet eden", cell: ({ invitedBy }) => <Person name={authorName(invitedBy)} note={invitedBy.publicId} /> },
  {
    title: "Tarih",
    cell: ({ createdAt, expiresAt }) => (
      <Person name={shortDateTime(createdAt)} note={`Son geçerlilik: ${shortDateTime(expiresAt)}`} />
    ),
  },
];
