"use client";

import { useState, useTransition } from "react";

import { BusyButton } from "@/components/ui/BusyButton";
import { interestLabels } from "@/content/publisher";
import type { InterestKind } from "@/lib/publisher/interests";
import { toggleInterestAction } from "@/server/publisher/actions";

import styles from "./publisher.module.css";

type InterestButtonProps = { kind: InterestKind; targetId: string; name: string; isActive: boolean };

export function InterestButton({ kind, targetId, name, isActive }: InterestButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [problem, setProblem] = useState("");
  const { add, remove } = interestLabels[kind];
  const label = isActive ? remove : add;

  const toggle = () =>
    startTransition(async () => {
      const result = await toggleInterestAction(kind, targetId);
      setProblem(result.ok ? "" : result.message);
    });

  return (
    <>
      <BusyButton
        type="button"
        className={styles.interest}
        aria-pressed={isActive}
        aria-label={`${name}: ${label}`}
        isBusy={isPending}
        onClick={toggle}
      >
        {label}
      </BusyButton>
      {problem && (
        <span className={styles.note} role="alert">
          {problem}
        </span>
      )}
    </>
  );
}
