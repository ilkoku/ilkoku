"use client";

import Link from "next/link";
import { useState } from "react";

import desk from "@/components/writer/desk.module.css";
import { EmptyState } from "@/components/writer/EmptyState";
import { StatLine } from "@/components/writer/StatLine";
import { feedbackCategories, feedbackPage as page } from "@/content/feedback";
import { isArchived, isUnread, type FeedbackEntry } from "@/lib/writer/feedback";
import { useOutcome } from "@/lib/writer/use-outcome";
import { markFeedbackAction } from "@/server/writer/feedback-actions";

import { FeedbackCard } from "./FeedbackCard";
import { FeedbackDialog } from "./FeedbackDialog";
import styles from "./feedback.module.css";

const tabs = {
  all: (entry: FeedbackEntry) => !isArchived(entry),
  unread: isUnread,
  archived: isArchived,
};
type Tab = keyof typeof tabs;

type FeedbackDeskProps = {
  entries: FeedbackEntry[];
  /** Bildirimden gelindiyse açık gelecek inceleme dosyası. */
  initial: FeedbackEntry | undefined;
};

export function FeedbackDesk({ entries, initial }: FeedbackDeskProps) {
  const [tab, setTab] = useState<Tab>("all");
  const [workId, setWorkId] = useState(initial?.work.id ?? "");
  const [category, setCategory] = useState("");
  const [isNewestFirst, setIsNewestFirst] = useState(true);
  const [onlyImportant, setOnlyImportant] = useState(false);
  const [openId, setOpenId] = useState(initial?.id);
  const { isPending, error, run } = useOutcome();
  const { stats, filters, empty } = page;

  const usedCategories = new Set(entries.flatMap(({ reports }) => reports.map((report) => report.category)));
  const works = new Map(entries.map(({ work }) => [work.id, work.title]));
  const matching = entries.filter(
    (entry) =>
      tabs[tab](entry) &&
      (!workId || entry.work.id === workId) &&
      (!category || entry.reports.some((report) => report.category === category)) &&
      (!onlyImportant || entry.isImportant),
  );
  const shown = isNewestFirst ? matching : matching.toReversed();
  const opened = entries.find(({ id }) => id === openId);

  const mark = ({ reports }: FeedbackEntry, status: "read" | "archived") =>
    run(() => markFeedbackAction(reports.map(({ id }) => id), status));

  const open = (entry: FeedbackEntry) => {
    setOpenId(entry.id);
    if (isUnread(entry)) mark(entry, "read");
  };

  return (
    <div className={styles.desk}>
      <div className={styles.tabs}>
        {(Object.keys(tabs) as Tab[]).map((key) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>
            {page.tabs[key]}
          </button>
        ))}
      </div>

      <section className={styles.filters} aria-label={filters.label}>
        <label>
          {filters.work}
          <select value={workId} onChange={(event) => setWorkId(event.target.value)}>
            <option value="">{filters.allWorks}</option>
            {[...works].map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label>
          {filters.category}
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">{filters.allCategories}</option>
            {Object.entries(feedbackCategories)
              .filter(([key]) => usedCategories.has(key))
              .map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          {filters.order}
          <select
            value={isNewestFirst ? "newest" : "oldest"}
            onChange={(event) => setIsNewestFirst(event.target.value === "newest")}
          >
            <option value="newest">{filters.newest}</option>
            <option value="oldest">{filters.oldest}</option>
          </select>
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={onlyImportant} onChange={(event) => setOnlyImportant(event.target.checked)} />
          {filters.important}
        </label>
      </section>

      {error ? (
        <p className={desk.error} role="alert">
          {error}
        </p>
      ) : null}

      {shown.length > 0 ? (
        <div>
          {shown.map((entry) => (
            <FeedbackCard key={entry.id} entry={entry} isPending={isPending} onOpen={open} onMark={mark} />
          ))}
        </div>
      ) : (
        <EmptyState icon="✦" title={empty.title} text={entries.length > 0 ? empty.filtered : empty.none}>
          {entries.length > 0 ? null : (
            <Link className={desk.outline} href="/eserlerim">
              {empty.link}
            </Link>
          )}
        </EmptyState>
      )}

      <StatLine
        stats={[
          { label: stats.unread, value: entries.filter(tabs.unread).length },
          { label: stats.total, value: entries.filter(tabs.all).length },
          { label: stats.important, value: entries.filter((entry) => entry.isImportant && !isArchived(entry)).length },
          { label: stats.archived, value: entries.filter(isArchived).length },
        ]}
      />

      {opened ? <FeedbackDialog key={opened.id} entry={opened} onClose={() => setOpenId(undefined)} /> : null}
    </div>
  );
}
