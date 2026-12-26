import Link from "next/link";

import desk from "@/components/writer/desk.module.css";
import { BusyButton } from "@/components/ui/BusyButton";
import { feedbackCategories, feedbackPage as page, professionalReview } from "@/content/feedback";
import { shortDate } from "@/lib/format";
import { isUnread, reviewTexts, type FeedbackEntry } from "@/lib/writer/feedback";

import styles from "./feedback.module.css";

type FeedbackCardProps = {
  entry: FeedbackEntry;
  isPending: boolean;
  onOpen: (entry: FeedbackEntry) => void;
  onMark: (entry: FeedbackEntry, status: "read" | "archived") => void;
};

/** Notun yazıldığı yer: bölümü duruyorsa o bölüm, yoksa eserin kendisi. Arşivdeki eser listesinden açılır. */
export function PlaceLink({ entry, className }: { entry: FeedbackEntry; className: string }) {
  const itemId = entry.isProfessional ? null : entry.reports[0].chapter?.itemId;
  const desk = `/yazmaya-devam/${entry.work.id}`;
  const work = entry.work.isArchived ? "/eserlerim" : desk;
  return (
    <Link className={className} href={itemId ? `${desk}?parca=${itemId}` : work}>
      {itemId ? page.actions.openChapter : page.actions.openWork}
    </Link>
  );
}

export function FeedbackCard({ entry, isPending, onOpen, onMark }: FeedbackCardProps) {
  const { actions, note } = page;
  const [report] = entry.reports;
  const review = entry.isProfessional ? reviewTexts(entry) : null;

  return (
    <article className={styles.card} data-unread={isUnread(entry)}>
      <header>
        <span aria-hidden="true">
          {review ? entry.reports.length : report.editor.charAt(0).toLocaleUpperCase("tr")}
        </span>
        <div>
          <strong>{review ? professionalReview.sender : report.editor}</strong>
          <small>{review ? review.sender : note.label}</small>
        </div>
        <time dateTime={entry.createdAt}>{shortDate(entry.createdAt)}</time>
      </header>

      <ul className={styles.badges}>
        <li>{review ? review.badge : (feedbackCategories[report.category] ?? report.category)}</li>
        {entry.isImportant ? <li data-important>{page.priority.important}</li> : null}
        <li data-unread={isUnread(entry)}>{page.status[entry.status]}</li>
      </ul>

      <div>
        <p className={styles.place}>
          <strong>{entry.work.title}</strong> ·{" "}
          {review ? professionalReview.place : (report.chapter?.title ?? note.wholeWork)}
        </p>
        <h2>{review ? review.title : report.title}</h2>
        {review ? (
          <ul className={styles.reports}>
            {entry.reports.map(({ id, stage, title, content }) => (
              <li key={id}>
                <small>{professionalReview.stages[stage]}</small>
                <strong>{title}</strong>
                <p>{content}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.summary}>{report.content}</p>
        )}
      </div>

      <div className={styles.actions}>
        <button type="button" className={desk.outline} onClick={() => onOpen(entry)}>
          {review ? review.open : actions.detail}
        </button>
        <PlaceLink entry={entry} className={desk.quiet} />
        {isUnread(entry) ? (
          <BusyButton type="button" className={desk.quiet} isBusy={isPending} onClick={() => onMark(entry, "read")}>
            {actions.markRead}
          </BusyButton>
        ) : null}
        {entry.status === "read" ? (
          <BusyButton type="button" className={desk.quiet} isBusy={isPending} onClick={() => onMark(entry, "archived")}>
            {actions.archive}
          </BusyButton>
        ) : null}
        {entry.status === "archived" ? (
          <BusyButton type="button" className={desk.quiet} isBusy={isPending} onClick={() => onMark(entry, "read")}>
            {actions.unarchive}
          </BusyButton>
        ) : null}
      </div>
    </article>
  );
}
