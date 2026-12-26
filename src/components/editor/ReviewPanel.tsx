"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";

import night from "@/components/account/night.module.css";
import { ActionButton } from "@/components/writer/ActionButton";
import { BusyButton } from "@/components/ui/BusyButton";
import desk from "@/components/writer/desk.module.css";
import { reviewAreas, reviewPanel as page, reviewPaths, secondEditorForm } from "@/content/editor";
import type { EditorOption, ReviewDraft, ReviewReport, ReviewStage, SecondEditorChoice } from "@/lib/editor/types";
import { useStored } from "@/lib/use-stored";
import { useOutcome } from "@/lib/writer/use-outcome";
import { completeReviewAction, releaseReviewAction, saveDraftAction } from "@/server/editor/review-actions";

import { SecondEditorDialog } from "./SecondEditorDialog";
import styles from "./review-form.module.css";

type ReviewPanelProps = {
  review: { workId: string; stage: ReviewStage; draft: ReviewDraft | null };
  title: string;
  passportPath: string;
  editors: EditorOption[];
};

const emptyReport: ReviewReport = { title: "", content: "", category: "genel", isImportant: false };

const unsavedSchema = z
  .object({
    title: z.string(),
    content: z.string(),
    category: z.string(),
    isImportant: z.boolean(),
    /** Üstüne yazılan taslağın tarihi. Taslak başka yerden değiştiyse bu kayıt geçersizdir. */
    base: z.string().nullable(),
  })
  .nullable();

const isSame = (a: ReviewReport, b: ReviewReport) =>
  a.title === b.title && a.content === b.content && a.category === b.category && a.isImportant === b.isImportant;

/**
 * Okunan kitabın altındaki rapor. Yazılanlar kaydedilene kadar tarayıcıda da durur; editör bölümler
 * arasında gezerken ya da sekme kapanınca kaybolmaz.
 */
export function ReviewPanel({ review, title, passportPath, editors }: ReviewPanelProps) {
  const { workId, stage, draft } = review;
  const router = useRouter();
  const [saved, setSaved] = useState<{ report: ReviewReport; at: string | null }>({
    report: draft ?? emptyReport,
    at: draft?.updatedAt ?? null,
  });
  const [unsaved, storeUnsaved] = useStored(`ilkoku:editor-review:${workId}:${stage}`, unsavedSchema, null);
  const [typed, setTyped] = useState<ReviewReport | null>(null);
  const { isPending, error, run } = useOutcome();

  const report = typed ?? (unsaved?.base === saved.at ? unsaved : null) ?? saved.report;
  const { title: heading, content, category, isImportant } = report;
  const isUnsaved = !isSame(report, saved.report);

  const change = (field: Partial<ReviewReport>) => {
    const next = { title: heading, content, category, isImportant, ...field };
    setTyped(next);
    storeUnsaved({ ...next, base: saved.at });
  };

  const save = () =>
    run(
      () => saveDraftAction(workId, { title: heading, content, category, isImportant }, saved.at),
      (at) => {
        setSaved({ report, at });
        storeUnsaved(null);
        // Tarayıcının sakladığı sayfalar eskir; geri tuşuyla dönülünce kaydedilen taslak açılır.
        router.refresh();
      },
    );

  const leave = (path: string) => {
    storeUnsaved(null);
    router.push(path);
  };

  const complete = async (next: SecondEditorChoice | null) => {
    const result = await completeReviewAction(workId, { title: heading, content, category, isImportant }, saved.at, next);
    if (result.ok) leave(result.value);
    return result;
  };

  const release = async () => {
    const result = await releaseReviewAction(workId);
    if (result.ok) leave(reviewPaths[stage]);
    return result;
  };

  const { fields } = page;
  return (
    <section id="inceleme" className={styles.panel} aria-labelledby="inceleme-basligi">
      <header>
        <p className={night.eyebrow}>{page.eyebrow}</p>
        <h2 id="inceleme-basligi">{page[stage].title}</h2>
        <p className={styles.hint}>{page[stage].text}</p>
      </header>

      <fieldset className={styles.fields} disabled={isPending}>
        <label className={styles.field}>
          <span>{fields.area}</span>
          <select value={category} onChange={(event) => change({ category: event.target.value })}>
            {Object.entries(reviewAreas).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>{fields.title}</span>
          <input
            value={heading}
            maxLength={160}
            placeholder={fields.titlePlaceholder}
            onChange={(event) => change({ title: event.target.value })}
          />
        </label>
        <label className={styles.field} data-wide="true">
          <span>{fields.content}</span>
          <textarea
            value={content}
            maxLength={10_000}
            rows={14}
            placeholder={fields.contentPlaceholder}
            onChange={(event) => change({ content: event.target.value })}
          />
        </label>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={isImportant}
            onChange={(event) => change({ isImportant: event.target.checked })}
          />
          {fields.important}
        </label>
      </fieldset>

      <p className={styles.hint} role="status">
        {isUnsaved ? page.unsaved : saved.at ? page.saved : null}
      </p>
      {error ? (
        <p className={desk.error} role="alert">
          {error}
        </p>
      ) : null}

      <div className={styles.actions}>
        {/* Taslak kaydedilince önceki gönderme denemesinin hatası silinir. */}
        <ActionButton
          key={saved.at}
          label={page[stage].complete}
          className={desk.primary}
          question={page[stage].question}
          action={() => complete(null)}
        />
        <BusyButton type="button" className={desk.outline} isBusy={isPending} onClick={save}>
          {isPending ? "Bekle…" : page.save}
        </BusyButton>
        {stage === "first" ? (
          <SecondEditorDialog
            label={secondEditorForm.open}
            title={title}
            editors={editors}
            note={secondEditorForm.reportNote}
            onChoose={complete}
          />
        ) : null}
        <Link className={desk.outline} href={passportPath} target="_blank">
          {page.passport}
        </Link>
        <ActionButton
          label={page.release}
          className={desk.quiet}
          question={page.releaseQuestion}
          action={release}
        />
      </div>
    </section>
  );
}
