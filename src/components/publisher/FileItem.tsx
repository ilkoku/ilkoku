import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { filesPage, publisherPaths } from "@/content/publisher";
import { fileSize, shortDate } from "@/lib/format";
import type { PublisherFile } from "@/lib/publisher/types";
import { removeFileAction } from "@/server/publisher/file-actions";

import styles from "./publisher.module.css";

export function FileItem({ file, canDownload }: { file: PublisherFile; canDownload: boolean }) {
  const { id, name, category, size, uploader, work, createdAt, canRemove } = file;
  const facts = [filesPage.categories[category], fileSize(size), uploader, shortDate(createdAt)];

  return (
    <li className={styles.file}>
      <div>
        <h3>{name}</h3>
        <p className={styles.hint}>{work}</p>
        <p className={styles.hint}>{facts.filter(Boolean).join(" · ")}</p>
      </div>
      <div className={styles.buttons}>
        {canDownload ? (
          // İndirme bir sayfa değil, dosyayı veren uçtur.
          <a className={desk.outline} href={`${publisherPaths.files}/${id}/indir`} aria-label={`${name}: ${filesPage.download}`}>
            {filesPage.download}
          </a>
        ) : (
          <span className={styles.hint}>{filesPage.noDownload}</span>
        )}
        {canRemove ? (
          <ActionButton
            className={desk.outline}
            label={filesPage.remove.label}
            question={filesPage.remove.question}
            action={removeFileAction.bind(null, id)}
          />
        ) : null}
      </div>
    </li>
  );
}
