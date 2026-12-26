"use client";

import { AccountForm } from "@/components/account/AccountForm";
import { readingPage } from "@/content/reader";
import { deleteCommentAction, editCommentAction } from "@/server/reading/actions";

import styles from "./comment.module.css";
import { CommentField } from "./CommentField";

const { own: texts } = readingPage.comments;

type OwnCommentProps = { id: string; text: string; isHidden?: boolean; isReply?: boolean };

/** Üyenin kendi yorumunun altındaki "Düzelt" ve "Sil". Yönetimin gizlediği yorum yalnız silinebilir. */
export const OwnComment = ({ id, text, isHidden = false, isReply = false }: OwnCommentProps) => (
  <div className={styles.own}>
    {isHidden ? null : (
      <details className={styles.report} name={`yorum-islemi-${id}`}>
        <summary>{texts.edit}</summary>
        <AccountForm action={editCommentAction.bind(null, id)} submit={texts.save}>
          <CommentField saved={text} />
        </AccountForm>
      </details>
    )}
    <details className={styles.report} name={`yorum-islemi-${id}`}>
      <summary>{texts.remove}</summary>
      <AccountForm action={deleteCommentAction.bind(null, id)} submit={texts.confirmButton}>
        <p>{isReply ? texts.confirmReply : texts.confirm}</p>
      </AccountForm>
    </details>
  </div>
);
