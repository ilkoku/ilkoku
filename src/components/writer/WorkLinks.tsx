"use client";

import Link from "next/link";

import { worksDesk } from "@/content/writer";
import { resumePath } from "@/lib/writer/desk-path";
import type { WriterWork } from "@/lib/writer/types";
import { deleteWorkAction, setArchivedAction } from "@/server/writer/work-actions";

import { ActionButton } from "./ActionButton";
import styles from "./desk.module.css";

const { archive, remove } = worksDesk;

type WorkLinksProps = {
  work: WriterWork;
  canDelete?: boolean;
  /** Eser listeden kalkınca ne olduğunu söyletir. */
  onDone?: (message: string) => void;
};

/** Eserin kartındaki işlemler. */
export function WorkLinks({ work, canDelete = false, onDone }: WorkLinksProps) {
  const { id, slug, title, status } = work;
  const deletion = canDelete ? (
    <ActionButton
      className={styles.quiet}
      label={remove.button}
      question={remove.confirm(title)}
      action={() => deleteWorkAction(id)}
      onDone={() => onDone?.(remove.done(title))}
    />
  ) : null;

  if (status === "archived") {
    return (
      <div className={styles.links}>
        <ActionButton
          className={styles.primary}
          label={archive.restore}
          action={() => setArchivedAction(id, false)}
          onDone={() => onDone?.(archive.restored(title))}
        />
        <Link href={`/eserlerim/${id}/pasaport`} className={styles.outline}>
          Eser Pasaportu
        </Link>
        {deletion}
      </div>
    );
  }
  return (
    <div className={styles.links}>
      <Link href={resumePath(id)} className={styles.primary}>
        Yazmaya Devam Et
      </Link>
      <Link href={`/kitap/${slug}/duzenle`} className={styles.outline}>
        Düzenle
      </Link>
      <Link href={`/eserlerim/${id}/pasaport`} className={styles.outline}>
        Eser Pasaportu
      </Link>
      <ActionButton
        className={styles.quiet}
        label={archive.button}
        question={archive.confirm(title, status === "published")}
        action={() => setArchivedAction(id, true)}
        onDone={() => onDone?.(archive.done(title))}
      />
      {deletion}
    </div>
  );
}
