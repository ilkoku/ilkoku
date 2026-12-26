import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { ArchivePanel } from "@/components/admin/ArchivePanel";
import { PageHeading } from "@/components/admin/PageHeading";
import { Metrics } from "@/components/admin/Panel";
import { roleNames } from "@/content/account";
import { archivePage as page } from "@/content/admin/archive";
import { userStatus } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getArchive } from "@/server/admin/archive";
import { authorName } from "@/server/reader/visible";

export const metadata = { title: page.seoTitle };

export default async function ArchivePage() {
  await requireAdmin(adminPaths.archive);
  const { users, works, publishers, comments } = await getArchive();

  return (
    <>
      <PageHeading {...page}>
        <Link href={adminPaths.deletion}>{page.deletion}</Link>
      </PageHeading>
      <Metrics
        items={[
          { label: page.users.metric, value: users.length },
          { label: page.works.metric, value: works.length },
          { label: page.publishers.metric, value: publishers.length },
          { label: page.comments.metric, value: comments.length },
        ]}
      />
      <div className={styles.columns}>
        <ArchivePanel kind="user" texts={page.users} rows={users}>
          {(user) => (
            <>
              <strong>
                <Link href={`${adminPaths.users}/${user.publicId}`}>{authorName(user)}</Link>
              </strong>
              <span>
                {roleNames[user.role]} · {userStatus[user.status].label} · {user.email}
              </span>
              <small>
                {user.publicId} · {shortDateTime(user.updatedAt)}
              </small>
            </>
          )}
        </ArchivePanel>
        <ArchivePanel kind="work" texts={page.works} rows={works}>
          {({ id, publicId, title, author, archivedAt, updatedAt }) => (
            <>
              <strong>
                <Link href={`${adminPaths.works}/${id}`}>{title}</Link>
              </strong>
              <span>{authorName(author)}</span>
              <small>
                {publicId} · {shortDateTime(archivedAt ?? updatedAt)}
              </small>
            </>
          )}
        </ArchivePanel>
        <ArchivePanel kind="publisher" texts={page.publishers} rows={publishers}>
          {({ id, publicId, companyName, archivedAt, updatedAt }) => (
            <>
              <strong>
                <Link href={`${adminPaths.publishers}/${id}`}>{companyName}</Link>
              </strong>
              <small>
                {publicId} · {shortDateTime(archivedAt ?? updatedAt)}
              </small>
            </>
          )}
        </ArchivePanel>
        <ArchivePanel kind="comment" texts={page.comments} rows={comments}>
          {({ publicId, content, user, work, updatedAt }) => (
            <>
              <strong>{work.title}</strong>
              <span>{authorName(user)}</span>
              <p>{content}</p>
              <small>
                {publicId} · {shortDateTime(updatedAt)}
              </small>
            </>
          )}
        </ArchivePanel>
      </div>
    </>
  );
}
