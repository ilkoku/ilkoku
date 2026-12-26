import Link from "next/link";

import styles from "./lesson-links.module.css";

type LessonLinksProps = {
  items: readonly { href: string; title: string; text: string }[];
  /** Büyük başlıklı, ikili dizilim. */
  large?: boolean;
};

/** Eğitimlere götüren kartlar. */
export function LessonLinks({ items, large }: LessonLinksProps) {
  return (
    <ul className={styles.links} data-large={large ? "" : undefined}>
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} prefetch={false}>
            <strong>{item.title}</strong>
            <span>{item.text}</span>
            <em>Eğitime geç <span aria-hidden="true">→</span></em>
          </Link>
        </li>
      ))}
    </ul>
  );
}
