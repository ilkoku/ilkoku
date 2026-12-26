"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { worksDesk } from "@/content/writer";
import type { WriterWork } from "@/lib/writer/types";
import { requestReviewAction, withdrawReviewAction } from "@/server/writer/work-actions";

import { ActionButton } from "./ActionButton";
import styles from "./desk.module.css";

const texts = worksDesk.review;

/** Eserin editör incelemesindeki yeri ve yazarın o anda yapabileceği işlem. */
export function ReviewPanel({ work }: { work: WriterWork }) {
  const { id, title, status, review } = work;
  const [done, setDone] = useState("");
  const notice = useRef<HTMLParagraphElement>(null);
  const canSubmit = status === "published" && review === "not_requested";
  const state = review === "not_requested" && !canSubmit ? texts.notPublished : texts.states[review];

  // Basılan düğme işlemle birlikte kalkar; odak yerine gelen söze geçer.
  const tell = (text: string) => {
    setDone(text);
    notice.current?.focus();
  };

  return (
    <section className={styles.review}>
      <h4>{texts.title}</h4>
      <p>{state.text}</p>
      {canSubmit ? (
        <ActionButton
          className={styles.outline}
          label={texts.submit}
          action={() => requestReviewAction(id)}
          onDone={() => tell(texts.submitted)}
        />
      ) : null}
      {state.status ? <p className={styles.badge}>{state.status}</p> : null}
      {review === "requested" ? (
        <ActionButton
          className={styles.quiet}
          label={texts.withdraw}
          question={texts.withdrawQuestion(title)}
          action={() => withdrawReviewAction(id)}
          onDone={() => tell(texts.withdrawn)}
        />
      ) : null}
      <p ref={notice} className={styles.done} role="status" tabIndex={-1}>
        {done}
      </p>
      {review === "completed" ? (
        <Link className={styles.outline} href={`/geri-bildirimler?eser=${id}`}>
          {texts.report}
        </Link>
      ) : null}
    </section>
  );
}
