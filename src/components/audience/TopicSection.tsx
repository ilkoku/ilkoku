import Link from "next/link";

import type { Topic, TopicGroup } from "@/lib/audience";

import styles from "./audience.module.css";
import { BodyText } from "./BodyText";
import { RoleIcon } from "./RoleIcon";
import { SectionHeading } from "./SectionHeading";

function TopicText({ topic }: { topic: Topic }) {
  return (
    <>
      {topic.label ? <p className={styles.eyebrow}>{topic.label}</p> : null}
      <h3>{topic.title}</h3>
      <BodyText body={topic.body} />
      {topic.link ? <Link className={styles.topicLink} href={topic.link.href}>{topic.link.label} →</Link> : null}
    </>
  );
}

export function TopicSection({ group }: { group: TopicGroup }) {
  return (
    <section className={styles.topics} id={group.id} data-tinted={group.tinted ? "" : undefined}>
      <div className={styles.container}>
        <SectionHeading eyebrow={group.eyebrow} title={group.title} text={group.text} />
        <div className={styles.topicGrid} data-layout={group.layout} data-compact={group.compact ? "" : undefined}>
          {group.topics.map((topic) => (
            <article className={styles.topic} key={topic.title} data-night={topic.night ? "" : undefined}>
              <RoleIcon role={topic.role} size={92} />
              <TopicText topic={topic} />
            </article>
          ))}
        </div>
        {group.closing ? (
          <article className={styles.closing}>
            <RoleIcon role={group.closing.role} size={92} />
            <div><TopicText topic={group.closing} /></div>
          </article>
        ) : null}
      </div>
    </section>
  );
}
