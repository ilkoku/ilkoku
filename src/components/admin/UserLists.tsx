import Link from "next/link";

import { requestStatus, roleNames } from "@/content/account";
import { userStatus } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { people, readersPage } from "@/content/admin/people";
import type { UserRole, UserStatus } from "@/generated/prisma/client";
import { shortDate, shortDateTime } from "@/lib/format";
import type { getEditors, getReaders, getUsers, getWriters } from "@/server/admin/people";
import { authorName } from "@/server/reader/visible";

import styles from "./admin.module.css";
import { Person, type Column } from "./DataTable";
import { Badge } from "./Panel";
import { Counts, RoleControl, StatusControl } from "./UserControls";

type RowOf<List extends (...args: never[]) => Promise<{ rows: unknown[] }>> = Awaited<ReturnType<List>>["rows"][number];

type Listed = {
  id: string;
  publicId: string;
  fullName: string;
  displayName: string | null;
  email: string;
  username: string | null;
  role: UserRole;
  status: UserStatus;
  lastLoginAt: Date | null;
  createdAt: Date;
};

export const usernameOf = (username: string | null) => (username ? `@${username}` : people.noUsername);

const columns = {
  id: {
    title: "İlkOku kimliği",
    cell: ({ publicId }) => (
      <Link href={`${adminPaths.users}/${publicId}`} className={styles.code}>
        {publicId}
      </Link>
    ),
  },
  person: {
    title: "Üye",
    cell: (user) => <Person name={authorName(user)} email={user.email} note={usernameOf(user.username)} />,
  },
  status: { title: "Hesap durumu", cell: (user) => <StatusControl user={user} name={authorName(user)} /> },
  lastLogin: {
    title: "Son giriş",
    cell: ({ lastLoginAt }) =>
      lastLoginAt ? <time dateTime={lastLoginAt.toISOString()}>{shortDateTime(lastLoginAt)}</time> : people.noLogin,
  },
  joined: {
    title: "Üyelik",
    cell: ({ createdAt }) => <time dateTime={createdAt.toISOString()}>{shortDate(createdAt)}</time>,
  },
} satisfies Record<string, Column<Listed>>;

export const userColumns: Column<RowOf<typeof getUsers>>[] = [
  columns.id,
  columns.person,
  { title: "Rol", cell: (user) => <RoleControl user={user} name={authorName(user)} /> },
  columns.status,
  {
    title: "Kayıtları",
    cell: ({ _count: { works, readingProgress, comments } }) => (
      <Counts
        items={[
          ["Eser", works],
          ["Okuma", readingProgress],
          ["Yorum", comments],
        ]}
      />
    ),
  },
  columns.lastLogin,
  columns.joined,
];

export const writerColumns: Column<RowOf<typeof getWriters>>[] = [
  columns.id,
  columns.person,
  columns.status,
  {
    title: "Üyelik türü",
    cell: ({ isPremium }) => <Badge tone={isPremium ? "calm" : "plain"}>{isPremium ? "Premium" : "Standart"}</Badge>,
  },
  {
    title: "Kayıtları",
    cell: ({ publicId, _count: { works, feedbackReceived, ownershipStamps, publisherSubmissions } }) => (
      <div className={styles.stack}>
        <Counts
          items={[
            ["Eser", works],
            ["Geri bildirim", feedbackReceived],
            ["Özgünlük", ownershipStamps],
            ["Başvuru", publisherSubmissions],
          ]}
        />
        <Link href={`${adminPaths.works}?yazar=${publicId}`} className={styles.link}>
          Eserleri gör →
        </Link>
      </div>
    ),
  },
  {
    title: "Profil",
    cell: ({ profile, emailVerified }) => (
      <div className={styles.stack}>
        <strong>%{profile?.completionPercentage ?? 0} dolu</strong>
        <span className={styles.small}>{profile?.city ?? "Konum belirtilmedi"}</span>
        <span className={styles.small}>{emailVerified ? "E-posta doğrulandı" : "E-posta bekliyor"}</span>
      </div>
    ),
  },
  columns.lastLogin,
  columns.joined,
];

export const readerColumns: Column<RowOf<typeof getReaders>>[] = [
  columns.id,
  columns.person,
  columns.status,
  {
    title: "Okuma aşaması",
    cell: ({ readingProgress: [latest] }) =>
      latest ? (
        <Person
          name={latest.completed ? "Tamamlandı" : `%${latest.progressPercent}`}
          email={latest.work.title}
          note={latest.work.publicId}
        />
      ) : (
        readersPage.notStarted
      ),
  },
  {
    title: "Hareketler",
    cell: ({ publicId, _count: { readingProgress, comments, favorites } }) => (
      <div className={styles.stack}>
        <Counts
          items={[
            ["Okuma", readingProgress],
            ["Yorum", comments],
            ["Favori", favorites],
          ]}
        />
        <Link href={`${adminPaths.readers}/${publicId}${comments > 0 ? "#yorumlar" : ""}`} className={styles.link}>
          {comments > 0 ? "Yorumları gör" : "Okuyucuyu gör"} →
        </Link>
      </div>
    ),
  },
  columns.lastLogin,
  columns.joined,
];

export const editorColumns: Column<RowOf<typeof getEditors>>[] = [
  columns.person,
  {
    title: "Profil",
    cell: ({ status, profile }) => (
      <div className={styles.stack}>
        <Badge tone={userStatus[status].tone}>{userStatus[status].label}</Badge>
        <span className={styles.small}>Profil %{profile?.completionPercentage ?? 0}</span>
      </div>
    ),
  },
  { title: "Aktif inceleme", cell: ({ _count }) => _count.editorReviewAssignments },
  { title: "Tamamlanan", cell: ({ _count }) => _count.feedbackWritten },
  { title: "Başvuru", cell: ({ roleRequests: [request] }) => (request ? requestStatus[request.status] : "Kayıt yok") },
  columns.joined,
  {
    title: "Ayrıntı",
    cell: ({ id }) => (
      <Link href={`${adminPaths.editors}/${id}`} className={styles.link}>
        Ayrıntıya git
      </Link>
    ),
  },
];

type Request = {
  id: string;
  requestedRole: UserRole;
  status: keyof typeof requestStatus;
  reviewNote: string | null;
};

export const RequestSummary = ({ request, note }: { request: Request; note: string }) => (
  <>
    <strong>
      {roleNames[request.requestedRole]} · {requestStatus[request.status]}
    </strong>
    <small>{note}</small>
    {request.reviewNote ? <p>{request.reviewNote}</p> : null}
  </>
);
