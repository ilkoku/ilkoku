"use client";

import Link from "next/link";

import night from "@/components/account/night.module.css";
import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { reviewPanel, reviewPaths, reviewsPage as page, secondEditorForm } from "@/content/editor";
import type { EditorOption, ReviewRow, ReviewView } from "@/lib/editor/types";
import { excerpt, longDate } from "@/lib/format";
import { withReturnPath } from "@/lib/return-path";
import { changeSecondEditorAction, releaseReviewAction } from "@/server/editor/review-actions";

import { SecondEditorDialog } from "./SecondEditorDialog";
import styles from "./reviews.module.css";

type ReviewItemProps = {
  review: ReviewRow;
  view: ReviewView;
  /** Görevi alan yoksa atanabilecek platform editörleri. */
  editors: EditorOption[];
};

/** Görevin bugün ne beklediğini anlatır. */
function describe({ reviewPath, waiting, status }: ReviewRow, view: ReviewView) {
  if (reviewPath) return page.views[view].next;
  if (waiting) return waiting.email ? page.awaiting.invited(waiting.email) : page.awaiting.pool;
  return view === "first" && status === "second_in_progress" ? page.second : page.unpublished;
}

export function ReviewItem({ review, view, editors }: ReviewItemProps) {
  const { id, slug, title, author, words, chapterCount, status, completedAt, reviewPath, waiting, report } = review;
  const { isPublished, canRelease } = review;
  const state = completedAt ? `Tamamlandı · ${longDate(completedAt)}` : page.status[status as keyof typeof page.status];
  const passport = `/kitap/${slug}/pasaport`;

  return (
    <li>
      <div>
        <p className={night.eyebrow}>{state}</p>
        <h2>{title}</h2>
        <p>
          {author} · {words.toLocaleString("tr-TR")} kelime
        </p>
      </div>
      <div>
        {view === "completed" && report ? (
          <>
            <h3>{report.title}</h3>
            <p>{excerpt(report.content, 180, "")}</p>
          </>
        ) : (
          <>
            <h3>{chapterCount} yayımlanmış bölüm</h3>
            <p>{describe(review, view)}</p>
          </>
        )}
      </div>
      <div className={styles.links}>
        {reviewPath ? (
          <Link className={desk.primary} href={reviewPath}>
            {page.actions.continue}
          </Link>
        ) : null}
        {report ? (
          <Link className={desk.outline} href={`/editor/incelemeler/${id}`}>
            {page.actions.report}
          </Link>
        ) : null}
        {waiting ? (
          <SecondEditorDialog
            label={secondEditorForm.change}
            title={title}
            editors={editors}
            onChoose={(choice) => changeSecondEditorAction(id, choice)}
          />
        ) : null}
        {isPublished ? (
          <Link className={desk.outline} href={withReturnPath(passport, reviewPaths[view])}>
            {page.actions.passport}
          </Link>
        ) : null}
        {canRelease ? (
          <ActionButton
            label={reviewPanel.release}
            className={desk.quiet}
            question={reviewPanel.releaseQuestion}
            action={releaseReviewAction.bind(null, id)}
          />
        ) : null}
      </div>
    </li>
  );
}
