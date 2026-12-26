"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";

import { ActionButton } from "@/components/writer/ActionButton";
import { BusyButton } from "@/components/ui/BusyButton";
import desk from "@/components/writer/desk.module.css";
import { publisherRequestsPage, publisherReviewPage as page } from "@/content/editor";
import type { PublisherReport } from "@/lib/editor/types";
import { useStored } from "@/lib/use-stored";
import { useOutcome } from "@/lib/writer/use-outcome";
import { releaseRequestAction, saveRequestReportAction } from "@/server/editor/request-actions";

import styles from "./review-form.module.css";

const unsavedSchema = z.object({ title: z.string(), category: z.string(), content: z.string() }).nullable();

type PublisherReportFormProps = { requestId: string; title: string; review: PublisherReport | null };

/** Yazılanlar kaydedilene kadar tarayıcıda da durur; editör eseri okuyup geri dönünce kaybolmaz. */
export function PublisherReportForm({ requestId, title, review }: PublisherReportFormProps) {
  const router = useRouter();
  const [unsaved, storeUnsaved] = useStored(`ilkoku:publisher-review:${requestId}`, unsavedSchema, null);
  const [saved, setSaved] = useState(review);
  const [saveCount, setSaveCount] = useState(0);
  const report = unsaved ?? saved ?? { title: "", category: page.defaultCategory, content: "" };
  const { isPending, error, run } = useOutcome();

  const change = (field: Partial<PublisherReport>) => storeUnsaved({ ...report, ...field });
  const keep = () => {
    setSaved(report);
    setSaveCount(saveCount + 1);
    storeUnsaved(null);
  };

  const complete = async () => {
    const result = await saveRequestReportAction(requestId, report, true);
    if (result.ok) storeUnsaved(null);
    return result;
  };

  const release = async () => {
    const result = await releaseRequestAction(requestId);
    if (result.ok) {
      storeUnsaved(null);
      router.push(publisherRequestsPage.path);
    }
    return result;
  };

  return (
    <section className={`${styles.panel} ${styles.page}`} aria-label={page.title}>
      <fieldset className={styles.fields} disabled={isPending}>
        <label className={styles.field}>
          <span>{page.fields.category}</span>
          <input
            value={report.category}
            maxLength={60}
            placeholder={page.categoryPlaceholder}
            onChange={(event) => change({ category: event.target.value })}
          />
        </label>
        <label className={styles.field}>
          <span>{page.fields.title}</span>
          <input value={report.title} maxLength={160} onChange={(event) => change({ title: event.target.value })} />
        </label>
        <label className={styles.field} data-wide="true">
          <span>{page.fields.content}</span>
          <textarea
            value={report.content}
            maxLength={10_000}
            rows={14}
            onChange={(event) => change({ content: event.target.value })}
          />
        </label>
      </fieldset>
      <p className={styles.hint}>{page.note}</p>
      <p className={styles.hint} role="status">
        {unsaved ? page.unsaved : saved ? page.saved : null}
      </p>
      {error ? (
        <p className={desk.error} role="alert">
          {error}
        </p>
      ) : null}
      <div className={styles.actions}>
        <BusyButton
          type="button"
          className={desk.outline}
          isBusy={isPending}
          onClick={() =>
            run(() => saveRequestReportAction(requestId, report, false), keep)
          }
        >
          {isPending ? "Bekle…" : page.save}
        </BusyButton>
        {/* Taslak kaydedilince önceki gönderme denemesinin hatası silinir. */}
        <ActionButton
          key={saveCount}
          label={page.complete}
          className={desk.primary}
          question={page.completeQuestion(title)}
          action={complete}
        />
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
