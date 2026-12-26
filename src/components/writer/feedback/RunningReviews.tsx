import { runningReviews as texts } from "@/content/feedback";
import type { ReviewProgress } from "@/lib/writer/feedback";

import styles from "./feedback.module.css";

export function RunningReviews({ reviews }: { reviews: ReviewProgress[] }) {
  return (
    <section className={styles.running} aria-labelledby="suren-incelemeler">
      <h2 id="suren-incelemeler">{texts.title}</h2>
      <ul>
        {reviews.map(({ workId, title, status }) => (
          <li key={workId}>
            <strong>{title}</strong>
            <p>{texts.states[status]}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
