import type { ReactNode } from "react";

import { readingPage } from "@/content/reader";
import { dateTime, initials } from "@/lib/format";
import type { ReaderComment } from "@/server/reading/comments";

import { OwnComment } from "./OwnComment";
import { ReportComment } from "./ReportComment";
import styles from "./comment.module.css";

type CommentProps = {
  comment: ReaderComment;
  replies?: ReaderComment[];
  /** Sayfayı açan üye; başkalarının yorumunu bildirebilir. */
  viewerId: string;
  /** Yorumun yazıldığı yer; birden çok eserin yorumu yan yanayken gösterilir. */
  place?: string;
  isHidden?: boolean;
  /** Başka bir yorumun altına yazılmış yanıt mı? */
  isReply?: boolean;
  children?: ReactNode;
};

export function Comment({ comment, replies = [], viewerId, place, isHidden, isReply, children }: CommentProps) {
  return (
    <article className={styles.comment} id={`yorum-${comment.id}`}>
      <span aria-hidden="true">{initials(comment.name)}</span>
      <div>
        <header>
          <strong>{comment.name}</strong>
          {comment.isAuthor ? <em>{readingPage.comments.authorReply}</em> : null}
          {comment.isEdited ? <small>{readingPage.comments.own.editedMark}</small> : null}
          <time dateTime={comment.at.toISOString()}>{dateTime(comment.at)}</time>
        </header>
        {place ? <small className={styles.place}>{place}</small> : null}
        <p>{comment.text}</p>
        {comment.userId === viewerId ? (
          <OwnComment id={comment.id} text={comment.text} isHidden={isHidden} isReply={isReply} />
        ) : (
          <ReportComment commentId={comment.id} name={comment.name} />
        )}
        {replies.map((reply) => (
          <Comment key={reply.id} comment={reply} viewerId={viewerId} isReply />
        ))}
        {children}
      </div>
    </article>
  );
}
