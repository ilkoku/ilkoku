import Link from "next/link";

import { AccountForm } from "@/components/account/AccountForm";
import { Comment } from "@/components/reading/Comment";
import { answerRate, CommentStats } from "@/components/writer/CommentStats";
import styles from "@/components/writer/comments.module.css";
import desk from "@/components/writer/desk.module.css";
import { WriterHero } from "@/components/writer/WriterHero";
import { writerComments as page } from "@/content/writer";
import { requireWriter } from "@/server/writer/access";
import { getCommentSummary, getLatestComments } from "@/server/writer/comments";
import { replyAction } from "@/server/writer/work-actions";

export const metadata = { title: page.seoTitle };

const shownWorks = 5;

export default async function WriterCommentsPage() {
  const { id } = await requireWriter("/yorumlarim");
  const [summary, latest] = [await getCommentSummary(id), await getLatestComments(id)];
  const comments = [...latest.filter(({ isAnswered }) => !isAnswered), ...latest.filter(({ isAnswered }) => isAnswered)];
  const { analysis, reply } = page;

  return (
    <>
      <WriterHero eyebrow={page.eyebrow} title={page.title} text={page.text} />

      {comments.length > 0 ? (
        <section className={styles.list} aria-label={page.title}>
          {comments.map((comment) => (
            <Comment
              key={comment.id}
              comment={comment}
              replies={comment.replies}
              viewerId={id}
              place={comment.place}
            >
              <strong className={styles.state}>{comment.isAnswered ? page.answered : page.waiting}</strong>
              {comment.isAnswered ? null : (
                <details className={styles.reply}>
                  <summary>{reply.open}</summary>
                  <AccountForm action={replyAction} submit={reply.submit}>
                    <input type="hidden" name="comment" value={comment.id} />
                    <label>
                      {reply.label}
                      <textarea name="reply" minLength={3} maxLength={600} placeholder={reply.placeholder} required />
                    </label>
                  </AccountForm>
                </details>
              )}
            </Comment>
          ))}
        </section>
      ) : (
        <p className={desk.empty}>{page.empty}</p>
      )}

      <CommentStats summary={summary} />

      <section className={styles.analysis} aria-labelledby="analiz-basligi">
        <header>
          <div>
            <h2 id="analiz-basligi">{analysis.title}</h2>
            <p>{analysis.text}</p>
          </div>
          <div>
            <a className={desk.outline} href="/yorumlarim/disa-aktar/csv" download>
              {analysis.csv}
            </a>
            <Link className={desk.primary} href="/yorumlarim/rapor">
              {analysis.report}
            </Link>
          </div>
        </header>
        {summary.works.length > 0 ? (
          <ol>
            {summary.works.slice(0, shownWorks).map((work) => (
              <li key={work.id}>
                <strong>{work.title}</strong>
                <span>
                  {work.total} yorum · {work.waiting} bekliyor · {answerRate(work)}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p>{analysis.empty}</p>
        )}
      </section>
    </>
  );
}
