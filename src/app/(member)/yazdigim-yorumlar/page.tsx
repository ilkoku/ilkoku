import Link from "next/link";

import { ListHero } from "@/components/reader/ListHero";
import lists from "@/components/reader/reader-lists.module.css";
import { Comment } from "@/components/reading/Comment";
import styles from "@/components/reading/own-comments.module.css";
import { ownComments as page } from "@/content/reader";
import { ownCommentsPath } from "@/lib/reading/paths";
import { requireReader } from "@/server/reader/access";
import { getOwnComments } from "@/server/reading/comments";

export const metadata = { title: page.seoTitle };

export default async function OwnCommentsPage() {
  const { user } = await requireReader(ownCommentsPath);
  const comments = await getOwnComments(user.id);

  return (
    <>
      <ListHero {...page} />
      {comments.length > 0 ? (
        <section className={styles.list} aria-label={page.title}>
          {comments.map((comment) => (
            <Comment
              key={comment.id}
              comment={comment}
              replies={comment.replies}
              viewerId={user.id}
              place={comment.place}
              isHidden={comment.isHidden}
              isReply={comment.isReply}
            >
              {comment.answered ? <blockquote>{page.answered(comment.answered)}</blockquote> : null}
              {comment.isHidden ? <p>{page.hidden}</p> : null}
              {comment.path ? <Link href={comment.path}>{page.open}</Link> : null}
            </Comment>
          ))}
        </section>
      ) : (
        <section className={lists.empty}>
          <h2>{page.empty.title}</h2>
          <p>{page.empty.text}</p>
          <Link href="/kesfet">Eserleri keşfet</Link>
        </section>
      )}
    </>
  );
}
