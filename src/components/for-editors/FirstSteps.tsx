import { LessonLinks } from "@/components/lessons/LessonLinks";

import styles from "./first-steps.module.css";

type FirstStepsProps = {
  eyebrow: string;
  title: string;
  text: string;
  items: readonly { href: string; title: string; text: string }[];
};

/** Editörlük Okulu'na başlarken önerilen üç eğitim. */
export function FirstSteps({ eyebrow, title, text, items }: FirstStepsProps) {
  return (
    <section className={styles.steps}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2>{title}</h2>
      <p className={styles.text}>{text}</p>
      <LessonLinks items={items} />
    </section>
  );
}
