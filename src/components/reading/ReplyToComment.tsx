"use client";

import { AccountForm } from "@/components/account/AccountForm";
import { readingPage } from "@/content/reader";
import { replyToCommentAction } from "@/server/reading/actions";

import styles from "./comment.module.css";
import { CommentField } from "./CommentField";

const { reply: texts } = readingPage.comments;

/** Konuşmanın sonundaki "Yanıtla"; yanıt, yorumun altındaki öteki yanıtlara eklenir. */
export const ReplyToComment = ({ commentId, name }: { commentId: string; name: string }) => (
  <details className={styles.report}>
    <summary aria-label={`${name} adlı üyenin yorumunu yanıtla`}>{texts.open}</summary>
    <AccountForm action={replyToCommentAction.bind(null, commentId)} submit={texts.submit} resetOnSuccess>
      <CommentField label={texts.label} placeholder={texts.placeholder} />
    </AccountForm>
  </details>
);
