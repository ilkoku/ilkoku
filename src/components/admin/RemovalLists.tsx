import Link from "next/link";

import { deletionPage as page, removals } from "@/content/admin/archive";
import { userStatus, workStatusOptions, workTone } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import type { RemovableKind } from "@/lib/admin/records";
import { removeRecordAction } from "@/server/admin/actions";
import type {
  getRemovableEditors,
  getRemovablePublishers,
  getRemovableWorks,
  getRemovableWriters,
} from "@/server/admin/archive";
import { authorName } from "@/server/reader/visible";

import styles from "./admin.module.css";
import { Person, type Column } from "./DataTable";
import { InlineForm } from "./InlineForm";
import { Badge } from "./Panel";
import { Counts } from "./UserControls";

type RowOf<List extends (...args: never[]) => Promise<unknown[]>> = Awaited<ReturnType<List>>[number];
type Removable = { id: string; isBlocked?: boolean };

/** Son sütun: onay kutusu ve silme düğmesi ya da silmenin neden kapalı olduğu. */
const removalColumn = (kind: RemovableKind): Column<Removable> => ({
  title: "Silme onayı",
  cell: ({ id, isBlocked }) =>
    isBlocked ? (
      <div className={styles.stack}>
        <Badge tone="wait">{page.protected}</Badge>
        <span className={styles.small}>{removals[kind].blocked}</span>
      </div>
    ) : (
      <InlineForm action={removeRecordAction.bind(null, kind, id)} submit={removals[kind].submit} tone="danger">
        <input
          name="confirmation"
          autoComplete="off"
          size={14}
          placeholder={page.confirm}
          aria-label={page.confirm}
          required
        />
      </InlineForm>
    ),
});

const accountStatus: Column<{ status: keyof typeof userStatus }> = {
  title: "Hesap durumu",
  cell: ({ status }) => <Badge tone={userStatus[status].tone}>{userStatus[status].label}</Badge>,
};

export const removableWriters: Column<RowOf<typeof getRemovableWriters>>[] = [
  {
    title: "Yazar",
    cell: (writer) => (
      <Person
        href={`${adminPaths.users}/${writer.publicId}`}
        name={authorName(writer)}
        email={writer.email}
        note={writer.publicId}
      />
    ),
  },
  accountStatus,
  {
    title: "Kayıtları",
    cell: ({ publicId, _count: { works, publisherSubmissions } }) => (
      <div className={styles.stack}>
        <Counts
          items={[
            ["Eser", works],
            ["Yayınevi başvurusu", publisherSubmissions],
          ]}
        />
        <Link href={`${adminPaths.works}?yazar=${publicId}`} className={styles.link}>
          Eserleri gör →
        </Link>
      </div>
    ),
  },
  removalColumn("yazar"),
];

export const removableEditors: Column<RowOf<typeof getRemovableEditors>>[] = [
  {
    title: "Editör",
    cell: (editor) => (
      <Person
        href={`${adminPaths.editors}/${editor.id}`}
        name={authorName(editor)}
        email={editor.email}
        note={editor.publicId}
      />
    ),
  },
  accountStatus,
  {
    title: "İncelemeleri",
    cell: ({ openReviews, openRequests, completed }) => (
      <Counts
        items={[
          ["Süren inceleme", openReviews],
          ["Yayınevi görevi", openRequests],
          ["Tamamlanan", completed],
        ]}
      />
    ),
  },
  removalColumn("editor"),
];

export const removableWorks: Column<RowOf<typeof getRemovableWorks>>[] = [
  {
    title: "Eser",
    cell: ({ id, title, publicId, author }) => (
      <Person href={`${adminPaths.works}/${id}`} name={title} email={authorName(author)} note={publicId} />
    ),
  },
  { title: "Durum", cell: ({ status }) => <Badge tone={workTone[status]}>{workStatusOptions[status]}</Badge> },
  {
    title: "Kayıtları",
    cell: ({ _count: { chapters, entitlements, commerceOrders } }) => (
      <Counts
        items={[
          ["Bölüm", chapters],
          ["Açık erişim", entitlements],
          ["Ödenmiş sipariş", commerceOrders],
        ]}
      />
    ),
  },
  removalColumn("eser"),
];

export const removablePublishers: Column<RowOf<typeof getRemovablePublishers>>[] = [
  {
    title: "Yayınevi",
    cell: ({ id, companyName, slug, publicId }) => (
      <Person href={`${adminPaths.publishers}/${id}`} name={companyName} email={slug} note={publicId} />
    ),
  },
  { title: "Durum", cell: ({ active }) => <Badge tone={active ? "good" : "bad"}>{active ? "Aktif" : "Pasif"}</Badge> },
  {
    title: "Kayıtları",
    cell: ({ _count: { members, submissions } }) => (
      <Counts
        items={[
          ["Etkin üye", members],
          ["Başvuru", submissions],
        ]}
      />
    ),
  },
  removalColumn("yayinevi"),
];
