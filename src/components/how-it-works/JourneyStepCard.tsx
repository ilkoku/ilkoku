import { RoleIcon } from "@/components/audience/RoleIcon";
import type { JourneyStep } from "@/content/how-it-works";

import styles from "./how-it-works.module.css";

/** Eserin yolculuğundaki bir adım. Kayıt çizgisi olan adım geniş ve lavanta çizilir. */
export function JourneyStepCard({ step }: { step: JourneyStep }) {
  return (
    <li className={styles.step} data-passport={step.trail ? "" : undefined}>
      <RoleIcon role={step.role} size={56} />
      <div>
        <h3 className={styles.subtitle}>{step.title}</h3>
        {step.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {step.trail ? (
          <ul className={styles.trail}>
            {step.trail.map((stage) => <li key={stage}>{stage}</li>)}
          </ul>
        ) : null}
      </div>
    </li>
  );
}
