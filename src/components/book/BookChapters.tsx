import Link from "next/link";

import site from "@/components/ui/site.module.css";
import type { Chapter, PublicWork } from "@/lib/catalog";
import { withReturnPath } from "@/lib/return-path";

import styles from "./book.module.css";

const pageRange = ({ start, end }: Chapter["pages"]) => (start === end ? `${start}` : `${start}–${end}`);

type BookChaptersProps = { work: PublicWork; returnPath: string; isMember: boolean };

const accessOf = ({ isPaid }: Chapter, isMember: boolean) =>
  isPaid ? "Eseri edinince okunur" : isMember ? "Okuyabilirsin" : "Ücretsiz üyelikle okunur";

export function BookChapters({ work, returnPath, isMember }: BookChaptersProps) {
  return (
    <section aria-labelledby="bolumler-basligi">
      <header className={styles.heading}>
        <p className={styles.eyebrow}>Okuma sırası</p>
        <h2 id="bolumler-basligi">Bölümler</h2>
      </header>
      <div className={styles.chapters}>
        {work.chapters.map((chapter) => (
          <article key={chapter.position}>
            <p className={styles.position}>{chapter.position}. Bölüm</p>
            <h3>{chapter.title}</h3>
            <p>
              {chapter.readingMinutes} dakika okuma · kitap s. {pageRange(chapter.pages)}
            </p>
            <strong>{accessOf(chapter, isMember)}</strong>
            <Link
              className={site.secondary}
              href={withReturnPath(
                `/oku/${work.slug}/bolum-${chapter.position}`,
                returnPath,
              )}
              prefetch={false}
            >
              Bölümü Oku
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
