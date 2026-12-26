import Link from "next/link";


import styles from "./help.module.css";

type PathCardsProps = {
  items: readonly { eyebrow: string; title: string; text: string; href: string; action: string }[];
};

/** Amaca göre doğru sayfaya götüren ikili kartlar. */
export function PathCards({ items }: PathCardsProps) {
  return (
    <ul className={styles.cards}>
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} prefetch={false}>
            <span className={styles.eyebrow}>{item.eyebrow}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <strong>{item.action} <span aria-hidden="true">→</span></strong>
          </Link>
        </li>
      ))}
    </ul>
  );
}
