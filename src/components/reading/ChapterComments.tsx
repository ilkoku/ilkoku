import Link from "next/link";

import { AccountForm } from "@/components/account/AccountForm";
import night from "@/components/account/night.module.css";
import { readingPage } from "@/content/reader";
import type { User } from "@/generated/prisma/client";
import { accountPath } from "@/lib/account";
import { isReader } from "@/server/reader/access";
import { addCommentAction } from "@/server/reading/actions";
import { commenterName, getComments } from "@/server/reading/comments";

import { Comment } from "./Comment";
import { CommentField } from "./CommentField";
import { CommentsDisclosure } from "./CommentsDisclosure";
import styles from "./reader.module.css";
import { ReplyToComment } from "./ReplyToComment";

const { comments: texts } = readingPage;

type ChapterCommentsProps = { chapterId: string; viewer: User; isAuthor: boolean };

/** Yorum yazma yeri; yazamayan üyeye nedenini söyler. */
function CommentForm({ chapterId, viewer, isAuthor }: ChapterCommentsProps) {
  if (!isReader(viewer)) {
    return (
      <p className={styles.noComments}>
        {isAuthor ? texts.answerFromDesk : texts.readersOnly}{" "}
        {isAuthor ? <Link href="/yorumlarim">{texts.openDesk}</Link> : null}
      </p>
    );
  }
  return (
    <section className={styles.commentForm} aria-labelledby="gorus-basligi">
      <h3 id="gorus-basligi">{texts.formTitle}</h3>
      <AccountForm action={addCommentAction} submit={texts.submit} resetOnSuccess>
        <input type="hidden" name="chapter" value={chapterId} />
        <CommentField />
        <p>
          {texts.shownAs(commenterName(viewer))} <Link href={`${accountPath}#kisisel-bilgiler`}>{texts.changeName}</Link>
        </p>
      </AccountForm>
    </section>
  );
}

export async function ChapterComments(props: ChapterCommentsProps) {
  const { total, items } = await getComments(props.chapterId);

  return (
    <CommentsDisclosure
      className={styles.comments}
      summary={
        <>
          <span>
            <span className={night.eyebrow}>{texts.eyebrow}</span>
            <h2>{texts.title}</h2>
          </span>
          <span>{total} yorum</span>
        </>
      }
    >
      <div className={styles.commentsBody}>
        <CommentForm {...props} />
        {items.length > 0 ? (
          <div className={styles.commentList}>
            {items.map((comment) => (
              <Comment key={comment.id} comment={comment} replies={comment.replies} viewerId={props.viewer.id}>
                {isReader(props.viewer) ? <ReplyToComment commentId={comment.id} name={comment.name} /> : null}
              </Comment>
            ))}
          </div>
        ) : (
          <p className={styles.noComments}>{texts.empty}</p>
        )}
      </div>
    </CommentsDisclosure>
  );
}
