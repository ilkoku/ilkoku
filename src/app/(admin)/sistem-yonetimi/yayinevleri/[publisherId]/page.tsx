import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/admin/admin.module.css";
import { SelectField, toOptions } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Facts, Panel } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import { RecordList } from "@/components/admin/RecordList";
import { roleNames } from "@/content/account";
import { publisherPage as page } from "@/content/admin/applications";
import { submissionTone, userStatus } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { roleView } from "@/content/admin/role-view";
import { roleLabels, submissionStatus } from "@/content/publisher";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { viewPublisherAction } from "@/server/admin/role-view-actions";
import { getPublisher } from "@/server/admin/publishers";

export const metadata = { title: page.seoTitle };

export default async function PublisherPage({ params }: { params: Promise<{ publisherId: string }> }) {
  const { publisherId } = await params;
  const path = `${adminPaths.publishers}/${publisherId}`;
  await requireAdmin(path);
  const publisher = await getPublisher(publisherId);
  if (!publisher) notFound();
  const { publisher: view } = roleView;
  const isOpen = publisher.active && publisher.verified && !publisher.archivedAt;

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={publisher.companyName} text={`${publisher.publicId} · ${publisher.slug}`}>
        <Link href={`${path}/uyeler`} className={styles.primary}>
          {page.team}
        </Link>
        <Link href={adminPaths.publishers}>{page.back}</Link>
      </PageHeading>

      <div className={styles.columns}>
        <Panel title={page.company}>
          <Facts
            items={[
              { label: "Durum", value: publisher.active ? "Aktif" : "Pasif" },
              { label: "Doğrulama", value: publisher.verified ? "Doğrulandı" : "Bekliyor" },
              { label: "Başvuru kabulü", value: publisher.acceptsSubmissions ? "Açık" : "Kapalı" },
              { label: "Web sitesi", value: publisher.websiteUrl },
              { label: "Oluşturma", value: shortDateTime(publisher.createdAt) },
              { label: "Arşiv", value: publisher.archivedAt ? shortDateTime(publisher.archivedAt) : null },
            ]}
          />
        </Panel>
        <Panel title={page.members.title} count={publisher.members.length}>
          <RecordList rows={publisher.members} empty={page.members.empty}>
            {({ role, active, user }) => (
              <>
                <strong>
                  <Link href={`${adminPaths.users}/${user.publicId}`}>{user.fullName}</Link>
                </strong>
                <span>{user.email}</span>
                <small>
                  {roleLabels[role]} · {active ? "Etkin üye" : "Pasif üye"} · {roleNames[user.role]} hesabı,{" "}
                  {userStatus[user.status].label.toLocaleLowerCase("tr")}
                </small>
              </>
            )}
          </RecordList>
        </Panel>
        <Panel title={view.title}>
          <p className={styles.text}>{isOpen ? view.text : view.closed}</p>
          {isOpen ? (
            <InlineForm action={viewPublisherAction.bind(null, publisher.id)} submit={view.submit} tone="primary">
              <div className={request.fields}>
                <SelectField name="role" label={view.role} options={toOptions(roleLabels)} />
              </div>
            </InlineForm>
          ) : null}
        </Panel>
      </div>

      <Panel title={page.submissions.title} count={publisher.submissions.length}>
        <RecordList rows={publisher.submissions} empty={page.submissions.empty}>
          {({ status, submittedAt, author, work }) => (
            <>
              <div className={styles.row}>
                <strong>
                  <Link href={`${adminPaths.works}/${work.id}`}>{work.title}</Link>
                </strong>
                <Badge tone={submissionTone[status]}>{submissionStatus[status]}</Badge>
                <time dateTime={submittedAt.toISOString()}>{shortDateTime(submittedAt)}</time>
              </div>
              <span>{author.fullName}</span>
            </>
          )}
        </RecordList>
      </Panel>
    </>
  );
}
