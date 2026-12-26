import Link from "next/link";

import { BookCover } from "@/components/book/BookCover";
import { genrePath, type ListedWork } from "@/lib/catalog";
import { ratings } from "@/lib/catalog/query";
import { excerpt, shortDate } from "@/lib/format";
import { withReturnPath } from "@/lib/return-path";

import styles from "./hub.module.css";

type WorkCardsProps = {
  works: readonly ListedWork[];
  /** Eser sayfasındaki geri okunun döneceği adres. */
  returnPath: string;
  /** Kartta gösterilen tarih; belirtilmezse etiketsiz yayın tarihi. */
  dateLabel?: "Yayımlandı" | "Güncellendi";
  /** Yazarın kendi sayfasında yazar adı tekrarlanmaz. */
  showAuthor?: boolean;
  showCover?: boolean;
};

export function WorkCards({ works, returnPath, dateLabel, showAuthor = true, showCover = false }: WorkCardsProps) {
  return (
    <div className={styles.grid}>
      {works.map((work) => {
        const bookHref = withReturnPath(`/kitap/${work.slug}`, returnPath);
        const genreHref = genrePath(work);
        const date = dateLabel === "Güncellendi" ? work.updatedAt : work.publishedAt;

        return (
          <article key={work.slug} className={styles.card}>
            {showCover ? (
              <div className={styles.cover} aria-hidden="true">
                <BookCover work={work} compact />
              </div>
            ) : null}
            <div className={styles.tags}>
              {genreHref ? (
                <Link href={withReturnPath(genreHref, returnPath)}>{work.genre}</Link>
              ) : (
                <span>{work.genre}</span>
              )}
              <span>{work.chapterCount} bölüm</span>
              <span>{ratings[work.rating].short}</span>
            </div>
            <h3>
              <Link href={bookHref}>{work.title}</Link>
            </h3>
            {showAuthor ? (
              <p className={styles.author}>
                <Link href={withReturnPath(`/yazarlar/${work.author.id}`, returnPath)}>{work.author.name}</Link>
              </p>
            ) : null}
            <p className={styles.description}>
              {excerpt(work.description, 180, "Yazar bu eser için henüz bir tanıtım metni eklemedi.")}
            </p>
            <div className={styles.footer}>
              <time dateTime={date}>
                {dateLabel ? `${dateLabel}: ` : null}
                {shortDate(date)}
              </time>
              <Link href={withReturnPath(`/kitap/${work.slug}/pasaport`, returnPath)}>Pasaport →</Link>
              <Link href={bookHref}>Eseri incele →</Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
