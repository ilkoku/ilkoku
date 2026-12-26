import Link from "next/link";

import styles from "./book.module.css";

type BookTopbarProps = {
  back: { href: string; label: string };
  /** Eser ziyaretçinin kendisininse yazı alanındaki sayfası. */
  deskPath?: string | null;
};

/** Kitabın üstündeki satır: geldiği yere, yazarı için de yazı alanına dönüş. */
export const BookTopbar = ({ back, deskPath }: BookTopbarProps) => (
  <nav className={styles.bar} aria-label="Kitap sayfası">
    <Link href={back.href}>
      <span aria-hidden="true">←</span> {back.label}
    </Link>
    {deskPath ? <Link href={deskPath}>Yazar alanında aç</Link> : null}
  </nav>
);
