import Link from "next/link";

import styles from "./link-grid.module.css";
import { SectionHeading } from "./SectionHeading";

type LinkCardsProps = {
  items: readonly { href: string; title: string; text: string }[];
};

type LinkGridProps = LinkCardsProps & { eyebrow: string; title: string; text?: string };

export function LinkCards({ items }: LinkCardsProps) {
  return (
    <ul className={styles.grid}>
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} prefetch={false}>
            <strong>{item.title}</strong>
            <span>{item.text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Sayfa sonundaki dörtlü bağlantı kartları. */
export function LinkGrid({ eyebrow, title, text, ...cards }: LinkGridProps) {
  return (
    <section className={styles.section}>
      <SectionHeading eyebrow={eyebrow} title={title} text={text} compact />
      <LinkCards {...cards} />
    </section>
  );
}
