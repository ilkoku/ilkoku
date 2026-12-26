import styles from "./panels.module.css";

type Intent = {
  eyebrow: string;
  question: string;
  answer: string;
  difference?: string;
  caseLabel: string;
  caseText: string;
  outputsLabel?: string;
  outputs: readonly string[];
};

/** Öne çıkan rehber ve eğitimlerin başındaki kısa yanıt kutusu. */
export function IntentPanel({ intent }: { intent: Intent }) {
  return (
    <section className={styles.intent} aria-label={intent.question}>
      <p className={styles.eyebrow}>{intent.eyebrow}</p>
      <h2>{intent.question}</h2>
      <p className={styles.answer}>{intent.answer}</p>
      {intent.difference ? <p className={styles.note}>{intent.difference}</p> : null}
      <div className={styles.intentGrid}>
        <div className={styles.case}>
          <p className={styles.eyebrow}>{intent.caseLabel}</p>
          <p>{intent.caseText}</p>
        </div>
        <div className={styles.outputs}>
          <p className={styles.eyebrow}>{intent.outputsLabel ?? "Bu rehberden çıkarken"}</p>
          <ul className={styles.bullets}>
            {intent.outputs.map((output) => (
              <li key={output}>{output}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
