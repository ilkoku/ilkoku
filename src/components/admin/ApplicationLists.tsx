import Link from "next/link";

import { requestStatus, roleNames } from "@/content/account";
import { requestTone, submissionTone } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { submissionStatus } from "@/content/publisher";
import { shortDate, shortDateTime } from "@/lib/format";
import { requestState, type RequestState } from "@/lib/role-request";
import type { getPublishers } from "@/server/admin/publishers";
import type { getLatestRequests, getLatestSubmissions } from "@/server/admin/role-requests";

import styles from "./admin.module.css";
import { Person, type Column } from "./DataTable";
import { Badge } from "./Panel";

type RowOf<List extends (...args: never[]) => Promise<unknown[]>> = Awaited<ReturnType<List>>[number];

const Moment = ({ value }: { value: Date }) => <time dateTime={value.toISOString()}>{shortDateTime(value)}</time>;

const RequestBadge = ({ state }: { state: RequestState }) => (
  <Badge tone={requestTone[state]}>{requestStatus[state]}</Badge>
);

export const requestColumns: Column<RowOf<typeof getLatestRequests>>[] = [
  { title: "Başvuru sahibi", cell: ({ user }) => <Person name={user.fullName} email={user.email} /> },
  { title: "Tür", cell: ({ requestedRole }) => roleNames[requestedRole] },
  { title: "Durum", cell: (request) => <RequestBadge state={requestState(request)} /> },
  { title: "Başvuru tarihi", cell: ({ createdAt }) => <Moment value={createdAt} /> },
  { title: "Son işlem", cell: ({ reviewedAt, updatedAt }) => <Moment value={reviewedAt ?? updatedAt} /> },
  { title: "Değerlendiren", cell: ({ reviewedBy }) => reviewedBy?.fullName ?? "—" },
  {
    title: "Ayrıntı",
    cell: ({ user }) => (
      <Link href={`${adminPaths.roles}?arama=${encodeURIComponent(user.email)}`} className={styles.link}>
        Rol kaydını aç
      </Link>
    ),
  },
];

export const submissionColumns: Column<RowOf<typeof getLatestSubmissions>>[] = [
  { title: "Başvuru sahibi", cell: ({ author }) => <Person name={author.fullName} email={author.email} /> },
  { title: "Eser", cell: ({ work }) => work.title },
  { title: "Yayınevi", cell: ({ publisher }) => publisher.companyName },
  { title: "Durum", cell: ({ status }) => <Badge tone={submissionTone[status]}>{submissionStatus[status]}</Badge> },
  { title: "Tarih", cell: ({ submittedAt }) => <Moment value={submittedAt} /> },
  { title: "Son işlem", cell: ({ updatedAt }) => <Moment value={updatedAt} /> },
  {
    title: "Ayrıntı",
    cell: ({ work }) => (
      <Link href={`${adminPaths.works}/${work.id}`} className={styles.link}>
        Eseri incele
      </Link>
    ),
  },
];

export const publisherColumns: Column<Awaited<ReturnType<typeof getPublishers>>["rows"][number]>[] = [
  { title: "Yayınevi", cell: ({ companyName, slug }) => <Person name={companyName} email={slug} /> },
  {
    title: "Sahibi",
    cell: ({ members: [owner] }) => (owner ? <Person name={owner.user.fullName} email={owner.user.email} /> : "Atanmamış"),
  },
  { title: "Üye", cell: ({ _count }) => _count.members },
  { title: "Başvuru", cell: ({ _count }) => _count.submissions },
  { title: "Durum", cell: ({ active }) => <Badge tone={active ? "good" : "bad"}>{active ? "Aktif" : "Pasif"}</Badge> },
  { title: "Oluşturma", cell: ({ createdAt }) => <time dateTime={createdAt.toISOString()}>{shortDate(createdAt)}</time> },
  {
    title: "Ayrıntı",
    cell: ({ id }) => (
      <Link href={`${adminPaths.publishers}/${id}`} className={styles.link}>
        Kayıt ve üyeler
      </Link>
    ),
  },
];
