"use server";

import { sendToSecondEditorAction } from "./editor-workflow.actions";
import { sendFirstEditorReviewToSecondAction } from "./first-review-submit.actions";
import type { EditorActionState } from "./types";

/**
 * One step for the first editor: complete the report for the second stage
 * and open the second-editor task (pool by default, or an external invite)
 * right away. Before this, the work sat in "awaiting_second_editor" until
 * the editor found a second button on /editor/incelemeler.
 */
export async function handOffFirstReviewToSecondEditorAction(
  state: EditorActionState,
  formData: FormData,
): Promise<EditorActionState> {
  const mode = String(formData.get("mode") ?? "").trim() || "pool";
  const externalEmail = String(formData.get("externalEmail") ?? "").trim();

  if (mode === "external" && !externalEmail) {
    return {
      message: "Dış editör için geçerli bir e-posta adresi yazın.",
      status: "error",
    };
  }

  const completed = await sendFirstEditorReviewToSecondAction(state, formData);

  if (completed.status !== "success") {
    return completed;
  }

  const handoff = new FormData();
  handoff.set("workId", String(formData.get("workId") ?? ""));
  handoff.set("mode", mode === "external" ? "external" : "pool");
  if (mode === "external") handoff.set("externalEmail", externalEmail);

  const sent = await sendToSecondEditorAction(completed, handoff);

  if (sent.status !== "success") {
    return {
      message: `Raporun kaydedildi ancak ikinci editör görevi açılamadı: ${sent.message} İncelemelerim > 2. Editör sayfasından tekrar deneyebilirsin.`,
      status: "error",
    };
  }

  return {
    ...sent,
    message:
      mode === "external"
        ? "Raporun kaydedildi ve dış editöre davet gönderildi."
        : "Raporun kaydedildi; eser ikinci editör havuzuna bırakıldı.",
  };
}