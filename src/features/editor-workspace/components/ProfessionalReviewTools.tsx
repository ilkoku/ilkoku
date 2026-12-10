"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { saveFirstEditorReviewDraftAction } from "../first-editor-review-state.actions";
import {
  completeSecondEditorReviewAction,
} from "../editor-workflow.actions";
import { handOffFirstReviewToSecondEditorAction } from "../first-review-handoff.actions";
import { completeFirstEditorReviewAction } from "../first-review-submit.actions";
import { releaseEditorReviewAction } from "../review-pool.actions";
import { saveSecondEditorReviewDraftAction } from "../second-editor-email.actions";
import { initialEditorActionState } from "../types";
import { EditorPassportDialog } from "./EditorPassportDialog";

type Draft = {
  category: string;
  content: string;
  priority: "normal" | "important";
  title: string;
} | null;

type ReviewStage = "first" | "second";

export function ProfessionalReviewTools({
  draft,
  stage,
  workId,
}: {
  draft: Draft;
  stage: ReviewStage;
  workId: string;
}) {
  const saveAction =
    stage === "second"
      ? saveSecondEditorReviewDraftAction
      : saveFirstEditorReviewDraftAction;

  const completeAction =
    stage === "second"
      ? completeSecondEditorReviewAction
      : completeFirstEditorReviewAction;

  const [draftState, draftAction, draftPending] = useActionState(
    saveAction,
    initialEditorActionState,
  );

  const [completeState, completeFormAction, completePending] =
    useActionState(
      completeAction,
      initialEditorActionState,
    );

  const [secondState, secondFormAction, secondPending] =
    useActionState(
      handOffFirstReviewToSecondEditorAction,
      initialEditorActionState,
    );

  const [releaseState, releaseFormAction, releasePending] =
    useActionState(
      releaseEditorReviewAction,
      initialEditorActionState,
    );

  const stageLabel =
    stage === "second"
      ? "İkinci editör incelemesi"
      : "Birinci editör incelemesi";

  return (
    <form className="professional-review-tools">
      <input name="workId" type="hidden" value={workId} />
      <input name="stage" type="hidden" value={stage} />

      <header>
        <p>Yalnızca size görünür</p>
        <h2>{stageLabel}</h2>
        <span>
          {stage === "second"
            ? "İkinci editör raporu tamamlanana kadar her iki rapor da yazara gösterilmez."
            : "Raporu doğrudan yazara gönderebilir veya isteğe bağlı olarak ikinci editör incelemesine aktarabilirsiniz."}
        </span>
      </header>

      <Field
        control="select"
        defaultValue={draft?.category ?? "genel"}
        label="Değerlendirme alanı"
        name="category"
      >
        <option value="genel">Genel değerlendirme</option>
        <option value="kurgu">Kurgu</option>
        <option value="dil">Dil ve anlatım</option>
        <option value="karakter">Karakter</option>
        <option value="tempo">Tempo</option>
        <option value="ozgunluk">Özgünlük</option>
      </Field>

      <Field
        defaultValue={draft?.title ?? ""}
        label="Rapor başlığı"
        maxLength={160}
        minLength={3}
        name="title"
        placeholder="Eserin profesyonel değerlendirmesi"
        required
      />

      <Field
        control="textarea"
        defaultValue={draft?.content ?? ""}
        label="Tam editör raporu"
        maxLength={10000}
        minLength={20}
        name="content"
        placeholder="Güçlü yönler, gelişim alanları ve somut öneriler…"
        required
        rows={12}
      />

      <label className="professional-review-tools__priority">
        <input
          defaultChecked={draft?.priority === "important"}
          name="priority"
          type="checkbox"
          value="important"
        />
        <span>Önemli değerlendirme</span>
      </label>

      <div className="professional-review-tools__actions">
        <EditorPassportDialog workId={workId} />

        <Button
          formAction={draftAction}
          loading={draftPending}
          type="submit"
          variant="secondary"
        >
          Taslak Kaydet
        </Button>

        {stage === "second" ? (
          <Button
            formAction={completeFormAction}
            loading={completePending}
            type="submit"
          >
            Nihai İncelemeyi Tamamla
          </Button>
        ) : (
          <>
            <Button
              formAction={completeFormAction}
              loading={completePending}
              type="submit"
            >
              Raporu Yazara Gönder ve Tamamla
            </Button>

            <Button
              formAction={secondFormAction}
              loading={secondPending}
              type="submit"
              variant="outline"
            >
              2. Editöre Gönder
            </Button>
          </>
        )}

        <Button
          formAction={releaseFormAction}
          formNoValidate
          loading={releasePending}
          onClick={(event) => {
            if (
              !window.confirm(
                "Görevi bırakırsan eser editör havuzuna döner ve taslak raporun silinir. Devam edilsin mi?",
              )
            ) {
              event.preventDefault();
            }
          }}
          type="submit"
          variant="ghost"
        >
          Görevi Bırak
        </Button>
      </div>

      {stage === "first" ? (
        <fieldset className="professional-review-tools__second">
          <legend>2. editöre gönderirken</legend>
          <label>
            <input defaultChecked name="mode" type="radio" value="pool" />
            <span>Genel editör havuzuna bırak</span>
          </label>
          <label>
            <input name="mode" type="radio" value="external" />
            <span>Dış editörü e-posta ile davet et</span>
          </label>
          <Field
            label="Dış editör e-posta adresi (yalnız davette)"
            name="externalEmail"
            placeholder="editor@example.com"
            type="email"
          />
        </fieldset>
      ) : null}

      {[draftState, completeState, secondState, releaseState]
        .filter((state) => state.message)
        .map((state) => (
          <p
            className={`editor-action-status editor-action-status--${state.status}`}
            key={`${state.status}-${state.message}`}
            role={state.status === "error" ? "alert" : "status"}
          >
            {state.message}
          </p>
        ))}
    </form>
  );
}