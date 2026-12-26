import Link from "next/link";

import { Dropdown } from "@/components/ui/Dropdown";
import type { Book, BookItem } from "@/lib/reading/book";
import { bookPagePath, withReturnPath } from "@/lib/return-path";

import styles from "./topbar.module.css";

type PlaceProps = { book: Book; item: BookItem; link: (path: string) => string };
type ReturnProps = { returnPath: string };

/** Üst çubuğun solu: kitaptan çıkış, kapak ve içindekiler. */
export function ReaderExits({ book, returnPath, link }: Omit<PlaceProps, "item"> & ReturnProps) {
  return (
    <nav className={styles.exits} aria-label="Kitap bağlantıları">
      <Link href={bookPagePath(book.slug, returnPath)} aria-label="Eser Sayfası">
        <span aria-hidden="true">←</span>
        <span>Eser Sayfası</span>
      </Link>
      <Link href={link(`/oku/${book.slug}/kapak`)}>Kapak</Link>
      <Link href={link(`/oku/${book.slug}/icindekiler`)}>İçindekiler</Link>
    </nav>
  );
}

/** Kitabın adı; açılınca bütün parçalar. */
export function ChapterMenu({ book, item, link }: PlaceProps) {
  return (
    <Dropdown
      className={styles.selector}
      summary={
        <>
          <strong>{book.title}</strong>
          <span>{item.label}</span>
        </>
      }
    >
      <div className={styles.panel}>
        <header>
          <strong>İçindekiler</strong>
          <small>Kapak, özel sayfalar ve bölümler yazarın yayın sırasıyla gösterilir.</small>
        </header>
        <nav className={styles.contents} aria-label="Kitap içindekiler">
          <Link href={link(`/oku/${book.slug}/kapak`)}>
            <small>Kapak</small>
            <strong>Ön kapak</strong>
          </Link>
          {book.items.some(({ isContents }) => isContents) ? null : (
            <Link href={link(`/oku/${book.slug}/icindekiler`)}>
              <small>Gezinme</small>
              <strong>İçindekiler listesi</strong>
            </Link>
          )}
          {book.items.map((other) => (
            <Link key={other.id} href={link(other.path)} aria-current={other.id === item.id ? "page" : undefined}>
              <small>{other.label}</small>
              <strong>{other.title}</strong>
              <small>{other.isLocked ? "Kilitli" : other.startPage === null ? null : `s. ${other.startPage}`}</small>
              {other.id === item.id ? <em>Şu an</em> : null}
            </Link>
          ))}
        </nav>
      </div>
    </Dropdown>
  );
}

export function ReadingMenu({ book, item, returnPath, link }: PlaceProps & ReturnProps) {
  const bookPath = `/kitap/${book.slug}`;
  const isFromBook = returnPath.split("?")[0] === bookPath;
  const menu = [
    ...(isFromBook ? [] : [{ label: "Geldiğin sayfaya dön", href: returnPath, arrow: "←" }]),
    { label: "Eser Sayfası", href: bookPagePath(book.slug, returnPath), arrow: "→" },
    { label: "Eser Pasaportu", href: withReturnPath(`${bookPath}/pasaport`, link(item.path)), arrow: "→" },
    { label: "İlkOku Ana Sayfa", href: "/", arrow: "→" },
  ];

  return (
    <Dropdown className={styles.menu} label="Okuma Menüsü" summary={<span>Okuma Menüsü</span>}>
      <div className={styles.panel}>
        <header>
          <strong>Okuma Menüsü</strong>
          <small>Kitaptan çık ya da kitabın bilgilerine bak.</small>
        </header>
        <nav aria-label="Okuma menüsü">
          {menu.map(({ label, href, arrow }) => (
            <Link key={label} href={href}>
              {label}
              <span aria-hidden="true">{arrow}</span>
            </Link>
          ))}
        </nav>
      </div>
    </Dropdown>
  );
}
