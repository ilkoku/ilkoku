"use client";

import { useState } from "react";

import { TextArea } from "@/components/account/Field";
import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { submissionPage } from "@/content/publisher";
import { decideAction } from "@/server/publisher/actions";

import styles from "./publisher.module.css";

/** Kabul ve ret kesin olduğu için önce onay sorulur. */
export function DecisionForm({ submissionId, isReviewing }: { submissionId: string; isReviewing: boolean }) {
  const [note, setNote] = useState("");
  const { label, placeholder, actions, question } = submissionPage.decision;

  return (
    <div className={styles.decision}>
      <TextArea
        label={label}
        placeholder={placeholder}
        maxLength={10_000}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      {isReviewing ? null : (
        <ActionButton
          label={actions.reviewing}
          className={desk.outline}
          action={() => decideAction(submissionId, "reviewing", note)}
        />
      )}
      <ActionButton
        label={actions.accepted}
        className={desk.primary}
        question={question.accepted}
        action={() => decideAction(submissionId, "accepted", note)}
      />
      <ActionButton
        label={actions.rejected}
        className={desk.quiet}
        question={question.rejected}
        action={() => decideAction(submissionId, "rejected", note)}
      />
    </div>
  );
}
