import Link from "next/link";

import { BookCover } from "@/components/book/BookCover";
import { genrePath, type ListedWork } from "@/lib/catalog";
import { ratings } from "@/lib/catalog/query";
import { excerpt, shortDate } from "@/lib/format";
import { withReturnPath } from "@/lib/return-path";

import styles from "./library.module.css";

/** Eserler sayfasındaki kart: yazarın kapağı, yüklemediyse baş harfli kapak. */
export function LibraryCard({ work, returnPath }: { work: ListedWork; returnPath: string }) {
  const genreHref = genrePath(work);

  return (
    <article className={styles.card}>
      {work.coverUrl ? (
        <div className={styles.photo} aria-hidden="true">
          <BookCover work={work} compact />
        </div>
      ) : (
        <div className={styles.cover} aria-hidden="true">
          <span>{work.genre}</span>
          <strong>{work.title.charAt(0).toLocaleUpperCase("tr-TR")}</strong>
        </div>
      )}
      <div className={styles.cardBody}>
        <div className={styles.tags}>
          {genreHref ? (
            <Link href={withReturnPath(genreHref, returnPath)}>{work.genre}</Link>
          ) : (
            <span>{work.genre}</span>
          )}
          <span>{ratings[work.rating].short}</span>
          <span>{work.chapterCount} bölüm</span>
        </div>
        <h3>
          <Link href={withReturnPath(`/kitap/${work.slug}`, returnPath)}>{work.title}</Link>
        </h3>
        {work.subtitle ? <p>{work.subtitle}</p> : null}
        <p className={styles.author}>
          <Link href={withReturnPath(`/yazarlar/${work.author.id}`, returnPath)}>{work.author.name}</Link>
        </p>
        <p>{excerpt(work.description, 190, "Eserin tanıtım metni henüz eklenmedi.")}</p>
        <div className={styles.cardFooter}>
          <time dateTime={work.publishedAt}>{shortDate(work.publishedAt)}</time>
          <Link href={withReturnPath(`/kitap/${work.slug}/pasaport`, returnPath)}>
            Pasaport <span aria-hidden="true">→</span>
          </Link>
          <Link href={withReturnPath(`/kitap/${work.slug}`, returnPath)}>
            Eseri incele <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
