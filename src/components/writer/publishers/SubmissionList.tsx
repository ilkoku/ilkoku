"use client";

import { useState } from "react";

import night from "@/components/account/night.module.css";
import { EmptyState } from "@/components/writer/EmptyState";
import { publishersPage as page } from "@/content/publishers";
import type { Submission } from "@/lib/writer/submissions";

import { SubmissionCard } from "./SubmissionCard";
import styles from "./publishers.module.css";

type Tab = keyof typeof page.tabs;

export function SubmissionList({ submissions }: { submissions: Submission[] }) {
  const [tab, setTab] = useState<Tab>("all");
  const texts = page.submissions;
  const shown = submissions.filter(({ status }) => tab === "all" || status === tab);

  return (
    <section className={styles.submissions}>
      <header>
        <p className={night.eyebrow}>{page.eyebrow}</p>
        <h2>{texts.title}</h2>
        <p>{texts.text}</p>
      </header>
      <div className={styles.pills}>
        {(Object.keys(page.tabs) as Tab[]).map((key) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>
            {page.tabs[key]}
          </button>
        ))}
      </div>
      {shown.length > 0 ? (
        shown.map((submission) => <SubmissionCard key={submission.id} submission={submission} />)
      ) : (
        <EmptyState
          icon={
            <svg viewBox="0 0 48 48">
              <path d="M10 9h20l8 8v22H10V9Zm20 0v8h8M16 24h16M16 30h12" />
            </svg>
          }
          {...texts.empty}
        />
      )}
    </section>
  );
}
