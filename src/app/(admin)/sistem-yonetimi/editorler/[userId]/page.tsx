import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Facts, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import { RequestSummary } from "@/components/admin/UserLists";
import { assignmentStatus, reviewStage, userStatus } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { editorPage as page } from "@/content/admin/people";
import { requireAdmin } from "@/server/admin/access";
import { getEditor } from "@/server/admin/people";
import { idField } from "@/server/form";
import { authorName } from "@/server/reader/visible";

export const metadata = { title: page.seoTitle };

export default async function EditorPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  await requireAdmin(`${adminPaths.editors}/${userId}`);
  const editor = idField.safeParse(userId).success ? await getEditor(userId) : null;
  if (!editor) notFound();

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={authorName(editor)} text={editor.email}>
        <Link href={`${adminPaths.users}/${editor.publicId}`}>Kullanıcı profili</Link>
        <Link href={adminPaths.editors}>{page.back}</Link>
      </PageHeading>

      <div className={styles.columns}>
        <Panel title={page.profile}>
          <Facts
            items={[
              { label: "Hesap durumu", value: userStatus[editor.status].label },
              { label: "Kullanıcı adı", value: editor.username },
              { label: "Şehir", value: editor.profile?.city },
              { label: "Web sitesi", value: editor.profile?.website },
              { label: "Biyografi", value: editor.bio },
            ]}
          />
        </Panel>
        <Panel title={page.roles.title}>
          <RecordList rows={editor.roleRequests} empty={page.roles.empty}>
            {(request) => <RequestSummary request={request} note={request.reviewedBy?.fullName ?? "Değerlendirilmedi"} />}
          </RecordList>
        </Panel>
      </div>

      <Panel title={page.reviews.title}>
        <RecordList rows={editor.editorReviewAssignments} empty={page.reviews.empty}>
          {({ stage, status, work }) => (
            <>
              <strong>{work.title}</strong>
              <small>
                {reviewStage[stage]} · {assignmentStatus[status]}
              </small>
              <Link href={`${adminPaths.works}/${work.id}`} className={styles.link}>
                Eseri aç
              </Link>
            </>
          )}
        </RecordList>
      </Panel>
    </>
  );
}
