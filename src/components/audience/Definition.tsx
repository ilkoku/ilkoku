import type { RoleName } from "@/lib/audience";

import styles from "./definition.module.css";
import { RoleIcon } from "./RoleIcon";
import { SectionHeading } from "./SectionHeading";

type DefinitionProps = {
  eyebrow: string;
  title: string;
  body: readonly string[];
  aside: { role: RoleName; title: string; text: string };
};

/** Sayfanın temel tanımı ve yanında onu özetleyen açık renkli kart. */
export function Definition({ eyebrow, title, body, aside }: DefinitionProps) {
  return (
    <section className={styles.definition}>
      <div>
        <SectionHeading eyebrow={eyebrow} title={title} align="start" />
        {body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <aside>
        <RoleIcon role={aside.role} size={80} />
        <h3>{aside.title}</h3>
        <p>{aside.text}</p>
      </aside>
    </section>
  );
}
