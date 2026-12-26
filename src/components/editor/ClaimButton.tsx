"use client";

import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { poolPage } from "@/content/editor";
import type { ReviewStage } from "@/lib/editor/types";
import { claimReviewAction } from "@/server/editor/review-actions";

type ClaimButtonProps = { workId: string; title: string; stage: ReviewStage; note?: string; className?: string };

export function ClaimButton({ workId, title, stage, note, className = desk.primary }: ClaimButtonProps) {
  const { claim, question } = poolPage[stage];
  return (
    <ActionButton
      label={claim}
      className={className}
      question={[question(title), note].filter(Boolean).join(" ")}
      action={() => claimReviewAction(workId, stage)}
    />
  );
}
