import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";

import { PublisherReportForm } from "@/components/editor/PublisherReportForm";
import styles from "@/components/editor/reviews.module.css";
import desk from "@/components/writer/desk.module.css";
import { WriterHero } from "@/components/writer/WriterHero";
import { editorEyebrow, publisherRequestsPage, publisherReviewPage as page } from "@/content/editor";
import { withReturnPath } from "@/lib/return-path";
import { requireEditor } from "@/server/editor/access";
import { getPublisherRequest } from "@/server/editor/publisher-requests";

export const metadata = { title: page.seoTitle };

export default async function PublisherReviewPage({ params }: { params: Promise<{ requestId: string }> }) {
  const { requestId } = await params;
  const path = `${publisherRequestsPage.path}/${requestId}`;
  const { user } = await requireEditor(path);
  const request = z.uuid().safeParse(requestId).success ? await getPublisherRequest(user.id, requestId) : null;
  if (!request) notFound();

  const { work, publisher, note, status, review, isCompensated } = request;
  const isCompleted = status === "completed";

  return (
    <>
      <WriterHero eyebrow={editorEyebrow} title={page.title} text={page.text(publisher, work.title)} isPlain />
      <article className={styles.request}>
        <header>
          <div>
            <h2>{work.title}</h2>
            <p>{work.author}</p>
          </div>
          <span className={desk.badge}>{isCompleted ? page.status.completed : page.status.in_progress}</span>
        </header>
        <p>
          <strong>{publisherRequestsPage.facts.note}:</strong> {note}
        </p>
        {isCompleted && isCompensated ? <p>{page.compensation}</p> : null}
        <div className={styles.links}>
          <Link className={desk.outline} href={withReturnPath(`/kitap/${work.slug}`, path)}>
            {publisherRequestsPage.actions.work}
          </Link>
          <Link className={desk.outline} href={publisherRequestsPage.path}>
            {page.back}
          </Link>
        </div>
      </article>
      {isCompleted && review ? (
        <article className={styles.report}>
          <header>
            <h2>{review.title}</h2>
            <p>{review.category}</p>
          </header>
          <p>{review.content}</p>
        </article>
      ) : (
        <PublisherReportForm requestId={requestId} title={work.title} review={review} />
      )}
    </>
  );
}
