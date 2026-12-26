import { InlineText } from "@/components/content/RichText";
import type { LessonSection } from "@/lib/lessons";

import styles from "./lesson.module.css";
import { LessonBlockView } from "./LessonBlockView";

/** Bir eğitim bölümü: rengi tone belirler, içindeki kutular ona uyar. */
export function LessonSectionView({ section }: { section: LessonSection }) {
  return (
    <section className={styles.section} data-tone={section.tone}>
      <p className={styles.eyebrow}>{section.eyebrow}</p>
      {section.title ? <h2>{section.title}</h2> : null}
      {section.text?.map((paragraph) => (
        <p className={styles.text} key={paragraph}><InlineText text={paragraph} /></p>
      ))}
      {section.blocks?.map((block, index) => (
        <LessonBlockView key={index} block={block} />
      ))}
    </section>
  );
}
