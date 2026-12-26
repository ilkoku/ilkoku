import { FileItem } from "@/components/publisher/FileItem";
import styles from "@/components/publisher/publisher.module.css";
import { UploadForm } from "@/components/publisher/UploadForm";
import { EmptyState } from "@/components/writer/EmptyState";
import { WriterHero } from "@/components/writer/WriterHero";
import { filesPage as page, publisherPaths } from "@/content/publisher";
import { uploadCategories } from "@/lib/publisher/files";
import { hasPermission, requireMember } from "@/server/publisher/access";
import { getFiles, getUploadTargets } from "@/server/publisher/files";

export const metadata = { title: page.seoTitle };

export default async function PublisherFilesPage() {
  const { member } = await requireMember(publisherPaths.files, "view_files");
  const categories = uploadCategories(member.permissions);
  const [files, targets] = await Promise.all([getFiles(member), categories.length > 0 ? getUploadTargets(member) : []]);

  return (
    <>
      <WriterHero eyebrow={member.publisher} title={page.title} text={page.text} />
      {categories.length > 0 ? (
        <section className={styles.card} aria-labelledby="dosya-yukle">
          <h2 id="dosya-yukle">{page.upload.title}</h2>
          {targets.length > 0 ? (
            <UploadForm targets={targets} categories={categories} />
          ) : (
            <p className={styles.hint}>{page.upload.noTarget}</p>
          )}
        </section>
      ) : null}
      {files.length > 0 ? (
        <ul className={styles.list}>
          {files.map((file) => (
            <FileItem key={file.id} file={file} canDownload={hasPermission(member, "download_files")} />
          ))}
        </ul>
      ) : (
        <EmptyState icon="✦" {...page.empty} />
      )}
    </>
  );
}
