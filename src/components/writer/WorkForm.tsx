"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";

import { BusyButton } from "@/components/ui/BusyButton";
import { editWork, newWorkPage as texts } from "@/content/writer";
import type { GenreGroup } from "@/lib/writer/genres";
import type { Classification, Completion } from "@/lib/writer/types";
import type { FormState } from "@/server/account/actions";

import { ClassificationFields } from "./ClassificationFields";
import { UnsavedGuard } from "./UnsavedGuard";
import styles from "./work-form.module.css";

type WorkFields = {
  id: string;
  title: string;
  subtitle: string | null;
  genre: string | null;
  description: string | null;
  completion: Completion | null;
  classification: Classification;
};

type WorkFormProps = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  submit: string;
  genreGroups: GenreGroup[];
  /** Düzenlenen eser; yeni eserde yoktur. */
  work?: WorkFields;
  isMinor: boolean;
};

const { progress } = editWork.details;
const unclassified: Classification = { rating: "unrated", warnings: [], confirmed: false };

/** Eserin başlık, tür, özet ve içerik sınıfı formu: yeni eser ve eser düzenleme sayfasında aynıdır. */
export function WorkForm({ action, submit, genreGroups, work, isMinor }: WorkFormProps) {
  const [state, send, isPending] = useActionState(action, null);
  const [classification, setClassification] = useState(work?.classification ?? unclassified);

  // Son yazılan harften bu yana kayıt başarılı olduysa kaydedilmemiş bir şey kalmamıştır.
  const [editedAfter, setEditedAfter] = useState<FormState>();
  const isUnsaved = editedAfter !== undefined && (state === editedAfter || state?.status === "error");

  // Form kendiliğinden gönderilseydi hata olunca yazılanlar silinirdi.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => send(form));
  };

  return (
    <>
      <form className={styles.form} action={send} onSubmit={onSubmit} onChange={() => setEditedAfter(state)}>
        {work ? <input type="hidden" name="work" value={work.id} /> : null}
        <label className={styles.field}>
          Başlık
          <input name="title" defaultValue={work?.title} placeholder={texts.titlePlaceholder} maxLength={200} required />
        </label>
        {work ? (
          <label className={styles.field}>
            {editWork.details.subtitle}
            <input name="subtitle" defaultValue={work.subtitle ?? ""} maxLength={280} />
          </label>
        ) : null}
        <label className={styles.field}>
          Tür
          <select name="genre" defaultValue={work?.genre ?? ""} required>
            <option value="" disabled>
              {texts.genrePlaceholder}
            </option>
            {genreGroups.map(({ category, genres }) => (
              <optgroup key={category} label={category}>
                {genres.map((genre) => (
                  <option key={genre}>{genre}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          {texts.summary}
          <textarea
            name="summary"
            defaultValue={work?.description ?? ""}
            placeholder={texts.summaryPlaceholder}
            maxLength={5000}
            rows={5}
          />
        </label>
        {work ? (
          <label className={styles.field}>
            {progress.label}
            <select name="completion" defaultValue={work.completion ?? ""}>
              {Object.entries(progress.options).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
            <small>{progress.hint}</small>
          </label>
        ) : null}
        <ClassificationFields value={classification} onChange={setClassification} isMinor={isMinor} />
        <BusyButton type="submit" className={styles.submit} isBusy={isPending}>
          {isPending ? "Bekle…" : submit}
        </BusyButton>
        {state && !isPending ? (
          <p className={styles.notice} data-status={state.status} role={state.status === "error" ? "alert" : "status"}>
            {state.message}
          </p>
        ) : null}
      </form>
      {/* Kendi penceresinin formu olduğu için bu formun dışında durur. */}
      {isUnsaved && !isPending ? <UnsavedGuard /> : null}
    </>
  );
}
