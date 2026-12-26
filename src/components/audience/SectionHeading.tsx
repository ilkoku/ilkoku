import styles from "./audience.module.css";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  text?: string;
  compact?: boolean;
  /** Başlık ortalıdır; yanında başka bir sütun varsa sola yaslanır. */
  align?: "start";
};

export function SectionHeading({ eyebrow, title, text, compact, align }: SectionHeadingProps) {
  return (
    <header className={styles.heading} data-compact={compact ? "" : undefined} data-align={align}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 className={styles.title}>{title}</h2>
      {text ? <p className={styles.lead}>{text}</p> : null}
    </header>
  );
}
