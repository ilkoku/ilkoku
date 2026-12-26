"use client";

import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";

import admin from "@/components/admin/admin.module.css";
import { UnsavedGuard } from "@/components/writer/UnsavedGuard";
import { BusyButton } from "@/components/ui/BusyButton";
import { editor as texts } from "@/content/cms/texts";
import { previewPath } from "@/content/cms/navigation";
import { findWords } from "@/lib/content/search";
import type { TextValue } from "@/lib/content/text";
import type { FormState } from "@/server/account/actions";
import { saveTextAction } from "@/server/content/text-actions";

import styles from "./editor.module.css";
import { ValueEditor, type LibraryImage } from "./ValueEditor";

type TextEditorProps = {
  textId: string;
  /** Bu sürüm üstünde çalışılıyor; arada başkası kaydederse sunucu reddeder. */
  seen: string;
  saved: TextValue;
  /** Ek sayfanın özgün metni yoktur. */
  original?: TextValue;
  sample: TextValue;
  images: LibraryImage[];
  canPublish: boolean;
  /** Sayfa **kalın** ve [bağlantı](/adres) yazımını gösterebiliyor mu? */
  hasRichText: boolean;
  query: string;
};

const leaveLook = { dialog: admin.ask, outline: admin.button, primary: `${admin.button} ${admin.primary}` };

const isSame = (one: TextValue, other: TextValue) => JSON.stringify(one) === JSON.stringify(other);

export function TextEditor({
  textId,
  seen,
  saved,
  original,
  sample,
  images,
  canPublish,
  hasRichText,
  query: firstQuery,
}: TextEditorProps) {
  const [value, setValue] = useState(saved);
  const [loaded, setLoaded] = useState(saved);
  // Metin yandaki düğmelerle değiştiyse çubuktaki son kayıt mesajı artık onu anlatmaz.
  const [isReplaced, setReplaced] = useState(false);
  const [query, setQuery] = useState(firstQuery);
  // Sunucudaki metin değiştiyse (eski sürüm getirildi, taslak silindi) düzenleyici de onu gösterir.
  if (loaded !== saved) {
    setLoaded(saved);
    if (!isSame(loaded, saved)) {
      setReplaced(!isSame(value, saved));
      setValue(saved);
    }
  }
  const isDirty = !isSame(value, saved);

  const [isPreviewing, setPreviewing] = useState(false);
  const [state, send, isPending] = useActionState(async (previous: FormState, form: FormData) => {
    const result = await saveTextAction(previous, form);
    if (result?.status === "success" && form.get("intent") === "preview") setPreviewing(true);
    return result;
  }, null);

  useEffect(() => {
    // Çıkış sorusu kalktıktan sonra gidilir; metin zaten kaydedildi.
    if (isPreviewing) window.location.assign(previewPath(textId));
  }, [isPreviewing, textId]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    form.set("value", JSON.stringify(value));
    setReplaced(false);
    startTransition(() => send(form));
  };

  return (
    <div className={styles.editor}>
      {isDirty && !isPreviewing ? <UnsavedGuard look={leaveLook} /> : null}
      <label className={styles.filter}>
        {texts.filter}
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <p className={admin.small}>{hasRichText ? texts.richHint : texts.plainHint}</p>

      {query && findWords(value, query) === null ? <p className={admin.empty}>{texts.filterEmpty}</p> : null}
      <ValueEditor
        name=""
        value={value}
        original={original}
        sample={sample}
        images={images}
        query={query}
        onChange={setValue}
      />

      <form className={styles.bar} onSubmit={onSubmit}>
        <input type="hidden" name="text" value={textId} />
        <input type="hidden" name="seen" value={seen} />
        <p data-status={state?.status} role="status">
          {isPending
            ? texts.waiting
            : state && (state.status === "error" || !(isDirty || isReplaced))
              ? state.message
              : isDirty
                ? texts.unsaved
                : texts.saved}
        </p>
        <BusyButton type="submit" name="intent" value="draft" className={admin.button} isBusy={isPending}>
          {texts.save}
        </BusyButton>
        <BusyButton type="submit" name="intent" value="preview" className={admin.button} isBusy={isPending}>
          {texts.preview}
        </BusyButton>
        {canPublish ? (
          <>
            <BusyButton
              type="submit"
              name="intent"
              value="publish"
              className={`${admin.button} ${admin.primary}`}
              isBusy={isPending}
            >
              {texts.publish}
            </BusyButton>
            <details>
              <summary>{texts.schedule.title}</summary>
              <label>
                {texts.schedule.label}
                <input type="datetime-local" name="publishAt" />
              </label>
              <BusyButton type="submit" name="intent" value="schedule" className={admin.button} isBusy={isPending}>
                {texts.schedule.submit}
              </BusyButton>
            </details>
          </>
        ) : null}
      </form>
    </div>
  );
}
