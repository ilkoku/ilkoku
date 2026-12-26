import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/admin/admin.module.css";
import { DataTable, Person, type Column } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Facts, Metrics, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import { RoleControl, StatusControl } from "@/components/admin/UserControls";
import { RequestSummary, usernameOf } from "@/components/admin/UserLists";
import {
  applicationStatus,
  assignmentStatus,
  commentStatus,
  reviewStage,
  reviewStatus,
  userStatus,
  workStatusOptions,
} from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { people, userPage as page } from "@/content/admin/people";
import { roleLabels } from "@/content/publisher";
import { excerpt, shortDate, shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { actionLabel, readMetadata } from "@/server/admin/audit-label";
import { getUser } from "@/server/admin/people";
import { authorName } from "@/server/reader/visible";

export const metadata = { title: page.seoTitle };

type UserRecord = NonNullable<Awaited<ReturnType<typeof getUser>>>;

const workPath = (id: string) => `${adminPaths.works}/${id}`;
const dateOrDash = (date: Date | null) => (date ? shortDateTime(date) : "—");

const workColumns: Column<UserRecord["works"][number]>[] = [
  { title: "Eser", cell: ({ id, title, publicId }) => <Person name={title} note={publicId} href={workPath(id)} /> },
  { title: "Durum", cell: ({ status }) => workStatusOptions[status] },
  { title: "Editör aşaması", cell: ({ editorReviewStatus }) => reviewStatus[editorReviewStatus] },
  {
    title: "Okuma / yorum",
    cell: ({ _count }) => `${_count.readingProgress} okuma · ${_count.comments} yorum · ${_count.favorites} favori`,
  },
  { title: "Tarih", cell: ({ createdAt }) => <time dateTime={createdAt.toISOString()}>{shortDate(createdAt)}</time> },
];

const reviewColumns: Column<UserRecord["editorReviewAssignments"][number]>[] = [
  { title: "Eser", cell: ({ work }) => <Person name={work.title} note={work.publicId} href={workPath(work.id)} /> },
  { title: "Aşama", cell: ({ stage }) => reviewStage[stage] },
  { title: "Durum", cell: ({ status }) => assignmentStatus[status] },
  { title: "Başlangıç", cell: ({ startedAt, assignedAt }) => dateOrDash(startedAt ?? assignedAt) },
  { title: "Tamamlanma", cell: ({ completedAt }) => dateOrDash(completedAt) },
];

export default async function UserPage({ params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params;
  await requireAdmin(`${adminPaths.users}/${publicId}`);
  const user = await getUser(publicId);
  if (!user) notFound();

  const { _count: counts, profile } = user;
  const name = authorName(user);

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={name} text={page.text(publicId)}>
        <Link href={adminPaths.users}>{page.back}</Link>
      </PageHeading>

      <Panel title={user.email} action={<Badge tone={userStatus[user.status].tone}>{userStatus[user.status].label}</Badge>}>
        <div className={styles.row}>
          <RoleControl user={user} name={name} />
          <StatusControl user={user} name={name} />
        </div>
        <Facts
          items={[
            { label: "Üyelik", value: shortDateTime(user.createdAt) },
            { label: "Son giriş", value: user.lastLoginAt ? shortDateTime(user.lastLoginAt) : people.noLogin },
            { label: "E-posta", value: user.emailVerified ? "Doğrulandı" : "Doğrulanmadı" },
            { label: "Hesap", value: user.deletedAt ? "Silinmiş" : user.isBanned ? "Engelli" : "Sistemde" },
          ]}
        />
      </Panel>

      <Metrics
        items={[
          { label: "Yazdığı eser", value: counts.works },
          { label: "Yaptığı yorum", value: counts.comments },
          { label: "Okuma kaydı", value: counts.readingProgress },
          { label: "Favori", value: counts.favorites },
          { label: "Tamamlanan inceleme", value: counts.editorReviewAssignments },
        ]}
      />

      <div className={styles.columns}>
        <Panel {...page.account}>
          <Facts
            items={[
              { label: "Ad soyad", value: user.fullName },
              { label: "Görünen ad", value: user.displayName },
              { label: "Kullanıcı adı", value: usernameOf(user.username) },
              { label: "Şehir / ülke", value: [profile?.city, profile?.country].filter(Boolean).join(" / ") },
              { label: "Profil tamamlanma", value: `%${profile?.completionPercentage ?? 0}` },
              { label: "Son güncelleme", value: shortDateTime(user.updatedAt) },
            ]}
          />
          {user.bio ? <p className={styles.text}>{user.bio}</p> : null}
        </Panel>
        <Panel eyebrow={page.roles.eyebrow} title={page.roles.title}>
          <RecordList rows={user.roleRequests} empty={page.roles.empty}>
            {(request) => <RequestSummary request={request} note={shortDateTime(request.reviewedAt ?? request.createdAt)} />}
          </RecordList>
        </Panel>
      </div>

      <Panel eyebrow={page.works.eyebrow} title={page.works.title} count={counts.works}>
        <DataTable label={page.works.title} columns={workColumns} rows={user.works} empty={page.works.empty} />
      </Panel>

      <Panel eyebrow={page.comments.eyebrow} title={page.comments.title} count={counts.comments}>
        <RecordList rows={user.comments} empty={page.comments.empty}>
          {(comment) => (
            <>
              <div className={styles.row}>
                <strong>{comment.work.title}</strong>
                <span className={styles.code}>{comment.publicId}</span>
                <Badge tone={commentStatus[comment.status].tone}>{commentStatus[comment.status].label}</Badge>
                <time dateTime={comment.createdAt.toISOString()}>{shortDateTime(comment.createdAt)}</time>
              </div>
              <p>{excerpt(comment.content, 180, "")}</p>
            </>
          )}
        </RecordList>
      </Panel>

      <div className={styles.columns}>
        <Panel eyebrow={page.reading.eyebrow} title={page.reading.title} count={counts.readingProgress}>
          <RecordList rows={user.readingProgress} empty={page.reading.empty}>
            {({ work, progressPercent, completed, lastReadAt }) => (
              <>
                <strong>{work.title}</strong>
                <span>
                  %{progressPercent} · {completed ? "Tamamlandı" : "Okunuyor"}
                </span>
                <small>Son okuma: {shortDateTime(lastReadAt)}</small>
              </>
            )}
          </RecordList>
        </Panel>
        <Panel eyebrow={page.favorites.eyebrow} title={page.favorites.title} count={counts.favorites}>
          <RecordList rows={user.favorites} empty={page.favorites.empty}>
            {({ work, createdAt }) => (
              <>
                <strong>{work.title}</strong>
                <small>
                  {work.publicId} · {shortDateTime(createdAt)}
                </small>
              </>
            )}
          </RecordList>
        </Panel>
      </div>

      <Panel eyebrow={page.reviews.eyebrow} title={page.reviews.title}>
        <DataTable
          label={page.reviews.title}
          columns={reviewColumns}
          rows={user.editorReviewAssignments}
          empty={page.reviews.empty}
        />
      </Panel>

      <div className={styles.columns}>
        <Panel eyebrow={page.memberships.eyebrow} title={page.memberships.title}>
          <RecordList rows={user.publisherMemberships} empty={page.memberships.empty}>
            {({ publisher, role, active }) => (
              <>
                <Link href={`${adminPaths.publishers}/${publisher.id}`} className={styles.link}>
                  {publisher.companyName}
                </Link>
                <span>
                  {publisher.publicId} · {roleLabels[role]}
                </span>
                <small>{active ? "Aktif üyelik" : "Pasif üyelik"}</small>
              </>
            )}
          </RecordList>
        </Panel>
        <Panel eyebrow={page.applications.eyebrow} title={page.applications.title}>
          <RecordList rows={user.publisherApplications} empty={page.applications.empty}>
            {({ publisherName, verificationStatus, submittedAt, createdAt }) => (
              <>
                <strong>{publisherName}</strong>
                <span>{applicationStatus[verificationStatus].label}</span>
                <small>{shortDateTime(submittedAt ?? createdAt)}</small>
              </>
            )}
          </RecordList>
        </Panel>
      </div>

      <Panel eyebrow={page.activity.eyebrow} title={page.activity.title}>
        <RecordList rows={user.auditLogs} empty={page.activity.empty}>
          {({ action, metadata: details, createdAt }) => (
            <div className={styles.row}>
              <strong>{actionLabel(action, readMetadata(details))}</strong>
              <time dateTime={createdAt.toISOString()}>{shortDateTime(createdAt)}</time>
            </div>
          )}
        </RecordList>
      </Panel>
    </>
  );
}
