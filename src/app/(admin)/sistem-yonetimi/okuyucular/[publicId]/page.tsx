import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Facts, Metrics, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import { commentStatus, userStatus } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { people, readerPage as page } from "@/content/admin/people";
import { shortDate, shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getReader } from "@/server/admin/people";
import { authorName } from "@/server/reader/visible";

export const metadata = { title: page.seoTitle };

export default async function ReaderPage({ params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params;
  await requireAdmin(`${adminPaths.readers}/${publicId}`);
  const reader = await getReader(publicId);
  if (!reader) notFound();

  const { comments, works, profile, _count } = reader;
  const countOf = (status: keyof typeof commentStatus) => comments.filter((comment) => comment.status === status).length;

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={authorName(reader)} text={`${publicId} · ${reader.email}`}>
        <Link href={adminPaths.readers}>{page.back}</Link>
      </PageHeading>
      <Metrics
        items={[
          { label: "Toplam yorum", value: comments.length },
          { label: "Yorum yapılan eser", value: works.length },
          { label: "Görünür", value: countOf("visible") },
          { label: "Bildirildi", value: countOf("reported") },
          { label: "Gizli", value: countOf("hidden") },
        ]}
      />

      <div className={styles.columns}>
        <Panel title={page.account}>
          <Facts
            items={[
              { label: "İlkOku kimliği", value: publicId },
              { label: "Hesap durumu", value: userStatus[reader.status].label },
              { label: "Kullanıcı adı", value: reader.username },
              { label: "Şehir / ülke", value: [profile?.city, profile?.country].filter(Boolean).join(" / ") },
              { label: "Profil tamamlanma", value: `%${profile?.completionPercentage ?? 0}` },
            ]}
          />
        </Panel>
        <Panel title={page.reading}>
          <Facts
            items={[
              { label: "Okuma kaydı", value: _count.readingProgress },
              { label: "Favori eser", value: _count.favorites },
              { label: "Son giriş", value: reader.lastLoginAt ? shortDateTime(reader.lastLoginAt) : people.noLogin },
              { label: "Üyelik tarihi", value: shortDate(reader.createdAt) },
            ]}
          />
        </Panel>
      </div>

      <Panel
        id="yorumlar"
        eyebrow={page.comments.eyebrow}
        title={page.comments.title}
        count={`${comments.length} yorum · ${works.length} eser`}
      >
        {works.length === 0 ? <p className={styles.empty}>{page.comments.empty}</p> : null}
        {works.map((group) => {
          const [{ work }] = group;
          return (
            <section key={work.id} className={styles.group}>
              <header className={styles.row}>
                <h3>{work.title}</h3>
                <span className={styles.code}>{work.publicId}</span>
                <span className={styles.small}>Bu eserde {group.length} yorum</span>
                <Link href={`${adminPaths.works}/${work.id}`} className={styles.link}>
                  Eseri incele
                </Link>
              </header>
              <RecordList rows={group} empty={page.comments.empty}>
                {(comment) => (
                  <>
                    <div className={styles.row}>
                      <span className={styles.code}>{comment.publicId}</span>
                      <Badge tone={commentStatus[comment.status].tone}>{commentStatus[comment.status].label}</Badge>
                      <time dateTime={comment.createdAt.toISOString()}>{shortDateTime(comment.createdAt)}</time>
                    </div>
                    <p>{comment.content}</p>
                    <small>
                      {comment.parentId ? "Yanıt" : "Ana yorum"} · {comment._count.replies} yanıt
                      {comment.editedAt ? " · Düzenlendi" : null}
                    </small>
                  </>
                )}
              </RecordList>
            </section>
          );
        })}
      </Panel>
    </>
  );
}
