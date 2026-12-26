"use client";

import { useEffect, useRef } from "react";

import night from "@/components/account/night.module.css";
import desk from "@/components/writer/desk.module.css";
import { feedbackCategories, feedbackPage as page, professionalReview } from "@/content/feedback";
import { dateTime } from "@/lib/format";
import { reviewTexts, type FeedbackEntry, type FeedbackReport } from "@/lib/writer/feedback";

import { PlaceLink } from "./FeedbackCard";
import styles from "./feedback.module.css";

const { facts, priority, note } = page;
const categoryOf = ({ category }: FeedbackReport) => feedbackCategories[category] ?? category;
const priorityOf = ({ isImportant }: FeedbackReport) => (isImportant ? priority.important : priority.normal);

function Facts({ items }: { items: Record<string, string> }) {
  return (
    <dl className={styles.facts}>
      {Object.entries(items).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Note({ entry }: { entry: FeedbackEntry }) {
  const [report] = entry.reports;
  return (
    <>
      <Facts
        items={{
          [facts.editor]: report.editor,
          [facts.work]: entry.work.title,
          [facts.chapter]: report.chapter?.title ?? note.wholeWork,
          [facts.category]: categoryOf(report),
          [facts.priority]: priorityOf(report),
          [facts.date]: dateTime(report.createdAt),
        }}
      />
      <section className={styles.content}>
        <h3>{note.heading}</h3>
        <p>{report.content}</p>
      </section>
    </>
  );
}

function Review({ entry }: { entry: FeedbackEntry }) {
  const { heading, text } = reviewTexts(entry);
  return (
    <>
      <div className={styles.intro}>
        <strong>{heading}</strong>
        <p>{text}</p>
      </div>
      {entry.reports.map((report) => (
        <article key={report.id} className={styles.report}>
          <header>
            <div>
              <p className={night.eyebrow}>{professionalReview.stages[report.stage]}</p>
              <h3>{report.title}</h3>
            </div>
            <time dateTime={report.createdAt}>{dateTime(report.createdAt)}</time>
          </header>
          <Facts
            items={{
              [facts.editor]: report.editor,
              [facts.area]: categoryOf(report),
              [facts.priority]: priorityOf(report),
            }}
          />
          <p>{report.content}</p>
        </article>
      ))}
    </>
  );
}

export function FeedbackDialog({ entry, onClose }: { entry: FeedbackEntry; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="geri-bildirim-basligi"
      onClose={onClose}
      onClick={({ target }) => (target === dialog.current ? dialog.current.close() : null)}
    >
      <div>
        <header>
          <div>
            <p className={night.eyebrow}>{entry.isProfessional ? reviewTexts(entry).heading : note.label}</p>
            <h2 id="geri-bildirim-basligi">{entry.isProfessional ? entry.work.title : entry.reports[0].title}</h2>
          </div>
          <button type="button" aria-label={page.actions.close} onClick={() => dialog.current?.close()}>
            ×
          </button>
        </header>
        {entry.isProfessional ? <Review entry={entry} /> : <Note entry={entry} />}
        <footer>
          <PlaceLink entry={entry} className={desk.primary} />
          <button type="button" className={desk.outline} onClick={() => dialog.current?.close()}>
            {page.actions.close}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
