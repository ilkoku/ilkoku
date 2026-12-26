import Link from "next/link";

import type { LessonBlock } from "@/lib/lessons";

import styles from "./lesson.module.css";

/** Eğitim bölümlerindeki her kutu türünün tek çizim yeri. */
export function LessonBlockView({ block }: { block: LessonBlock }) {
  switch (block.type) {
    case "cards": {
      const { numbering } = block;
      const List = numbering ? "ol" : "ul";
      return (
        <List className={styles.cards} data-columns={block.columns} data-surface={block.surface}>
          {block.items.map((item, index) => (
            <li key={item.title}>
              {numbering ? <p className={styles.stage}>Aşama {index + 1}</p> : null}
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </List>
      );
    }

    case "list":
      return (
        <ul className={styles.list} data-columns={block.columns}>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );

    case "questions":
      return (
        <ul className={styles.questions}>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );

    case "comparison":
      return (
        <ul className={styles.comparison}>
          {block.items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <div>
                <p className={styles.weak}>{block.weakLabel}</p>
                <p>“{item.weak}”</p>
              </div>
              <div>
                <p className={styles.strong}>{block.strongLabel}</p>
                <p>“{item.strong}”</p>
              </div>
            </li>
          ))}
        </ul>
      );

    case "versus":
      return (
        <div className={styles.versus}>
          {block.items.map((item, index) => (
            <div key={item.label}>
              <h3 className={index === 0 ? styles.weak : styles.strong}>{item.label}</h3>
              <p>{item.text}</p>
              {item.note ? <p className={styles.versusNote}>{item.note}</p> : null}
            </div>
          ))}
        </div>
      );

    case "note":
      return (
        <div className={styles.note} data-night={block.night ? "" : undefined}>
          {block.title ? <strong>{block.title}</strong> : null}
          <p>{block.text}</p>
        </div>
      );

    case "link":
      return (
        <Link className={styles.link} href={block.href}>
          {block.label} →
        </Link>
      );

    case "actions":
      return (
        <p className={styles.actions}>
          {block.items.map((item, index) => (
            <Link
              key={item.href}
              className={index === 0 ? styles.primary : styles.secondary}
              href={item.href}
              prefetch={false}
            >
              {item.label}
            </Link>
          ))}
        </p>
      );
  }
}
