import night from "@/components/account/night.module.css";
import { deskPage, submissionPage } from "@/content/publisher";
import { dateTime } from "@/lib/format";
import type { SubmissionEvent } from "@/lib/publisher/types";

import styles from "./publisher.module.css";

export function Timeline({ events }: { events: SubmissionEvent[] }) {
  const { eyebrow, title, actor: actorLabel, types } = submissionPage.timeline;

  return (
    <section className={styles.card}>
      <p className={night.eyebrow}>{eyebrow}</p>
      <h2>{title}</h2>
      <ol className={styles.timeline}>
        {events.map(({ id, type, title: event, detail, actor, createdAt }) => (
          <li key={id}>
            <header>
              <span className={night.eyebrow}>{types[type]}</span>
              <time dateTime={createdAt}>{dateTime(createdAt)}</time>
            </header>
            <h3>{event}</h3>
            {detail ? <p>{detail}</p> : null}
            <small>
              {actorLabel}: {actor ?? deskPage.activity.system}
            </small>
          </li>
        ))}
      </ol>
    </section>
  );
}
