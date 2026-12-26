import Link from "next/link";

import button from "@/components/account/night.module.css";
import { BookCover } from "@/components/book/BookCover";
import { BookCoverScene } from "@/components/reading/BookCoverScene";
import { ReadingRoom } from "@/components/reading/ReadingRoom";
import styles from "@/components/reading/front-matter.module.css";
import type { SearchParams } from "@/lib/catalog/query";
import { bookPagePath } from "@/lib/return-path";
import { moodOf } from "@/lib/writer/atmosphere/mood-of";
import { openBook } from "@/server/reading/open";
import { readingMetadata } from "@/server/reading/title";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export const generateMetadata = async ({ params }: Props) => readingMetadata((await params).slug, "Ön kapak");

export default async function CoverPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const { book, returnPath, link } = await openBook(slug, "kapak", query);
  const first = book.items.find((item) => !item.isContents);
  const mood = moodOf(book.genre);

  return (
    <ReadingRoom trace={mood.colors.paperAccent}>
      {mood.scene ? <BookCoverScene name={mood.scene} /> : null}
      <main className={styles.cover}>
        <nav aria-label="Kapak menüsü">
          <Link href={bookPagePath(slug, returnPath)}>← Eser bilgilerine dön</Link>
          <span>Ön kapak</span>
        </nav>
        <div className={styles.jacket}>
          <BookCover work={book} />
        </div>
        <h1>{book.title}</h1>
        <p>{book.author}</p>
        {first ? (
          <Link className={button.button} href={link(first.path)}>
            Kitabı Aç →
          </Link>
        ) : (
          <p>Bu eserin henüz yayımlanmış bir bölümü yok.</p>
        )}
        <Link className={styles.contentsLink} href={link(`/oku/${slug}/icindekiler`)}>
          İçindekiler →
        </Link>
        <small>Sayfa numaraları kapaktan sonra başlar.</small>
      </main>
    </ReadingRoom>
  );
}
