import Link from "next/link";

import type { ListedWork } from "@/lib/catalog";
import { withReturnPath } from "@/lib/return-path";

import { BookCover } from "./BookCover";
import styles from "./book.module.css";

export function MoreByAuthor({ works, returnPath }: { works: ListedWork[]; returnPath: string }) {
  return (
    <section className={styles.more} aria-labelledby="ayni-yazar-basligi">
      <header className={styles.heading}>
        <p className={styles.eyebrow}>Yazarın dünyası</p>
        <h2 id="ayni-yazar-basligi">Aynı Yazarın Diğer Eserleri</h2>
      </header>
      {works.length > 0 ? (
        <div className={styles.moreGrid}>
          {works.map((work) => (
            <article key={work.slug}>
              <BookCover work={work} compact />
              <div>
                <p className={styles.eyebrow}>{work.genre}</p>
                <h3>{work.title}</h3>
                <Link href={withReturnPath(`/kitap/${work.slug}`, returnPath)}>Eseri İncele →</Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.moreEmpty}>
          <h3>Yazarın başka yayımlanmış eseri bulunmuyor</h3>
          <p>Yeni eserler yayımlandığında burada yer alacak.</p>
        </div>
      )}
    </section>
  );
}
