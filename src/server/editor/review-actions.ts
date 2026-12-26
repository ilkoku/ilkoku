"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { reviewPaths } from "@/content/editor";
import type { ReviewReport, ReviewStage, SecondEditorChoice } from "@/lib/editor/types";
import { attempt, check, idField } from "@/server/form";
import { post } from "@/server/mail/editor-letters";

import { getActingEditor } from "./access";
import { tellFavoriteReaders } from "./favorite-readers";
import { choiceSchema, draftSchema, reportSchema } from "./input";
import { claimReview, completeReview, releaseReview, saveDraft } from "./review";
import { changeSecondEditor } from "./second-editor";

const stageField = z.enum(["first", "second"]);

export async function claimReviewAction(id: string, wantedStage: ReviewStage) {
  const [workId, stage] = [idField.parse(id), stageField.parse(wantedStage)];
  const result = await attempt(async () => {
    const editor = await getActingEditor();
    const envelopes = await claimReview(editor, workId, stage);
    after(async () => {
      if (stage === "first") await tellFavoriteReaders(workId, "started");
      await post(envelopes);
    });
  });
  if (result.ok) redirect(reviewPaths[stage]);
  // Liste yenilenmez: yenilenseydi kart, reddin nedeniyle birlikte kaybolurdu.
  return result;
}

const seenField = z.iso.datetime().nullable();

export async function saveDraftAction(workId: string, report: ReviewReport, seen: string | null) {
  return attempt(async () => {
    const { id } = await getActingEditor();
    return saveDraft(id, idField.parse(workId), check(draftSchema, report), seenField.parse(seen));
  });
}

export async function completeReviewAction(
  id: string,
  report: ReviewReport,
  seen: string | null,
  next: SecondEditorChoice | null,
) {
  const workId = idField.parse(id);
  return attempt(async () => {
    const editor = await getActingEditor();
    const { envelopes, isFinal } = await completeReview(
      editor,
      workId,
      check(reportSchema, report),
      seenField.parse(seen),
      check(choiceSchema.nullable(), next),
    );
    after(async () => {
      if (isFinal) await tellFavoriteReaders(workId, "completed");
      await post(envelopes);
    });
    return isFinal ? reviewPaths.completed : reviewPaths.first;
  });
}

export async function releaseReviewAction(workId: string) {
  const result = await attempt(async () => releaseReview((await getActingEditor()).id, idField.parse(workId)));
  refresh();
  return result;
}

export async function changeSecondEditorAction(workId: string, choice: SecondEditorChoice) {
  const result = await attempt(async () => {
    const editor = await getActingEditor();
    const envelopes = await changeSecondEditor(editor, idField.parse(workId), check(choiceSchema, choice));
    after(() => post(envelopes));
  });
  refresh();
  return result;
}
