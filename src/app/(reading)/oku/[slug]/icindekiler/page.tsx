import Link from "next/link";

import { ReadingRoom } from "@/components/reading/ReadingRoom";
import styles from "@/components/reading/front-matter.module.css";
import type { SearchParams } from "@/lib/catalog/query";
import { traceOf } from "@/lib/reading/trace";
import { bookPagePath } from "@/lib/return-path";
import { openBook } from "@/server/reading/open";
import { readingMetadata } from "@/server/reading/title";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export const generateMetadata = async ({ params }: Props) => readingMetadata((await params).slug, "İçindekiler");

export default async function ContentsPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const { book, returnPath, link } = await openBook(slug, "icindekiler", query);

  // Kitabın kendi içindekiler sayfası varsa okur onun kitaptaki yerinden devam eder; yoksa sayfa kapaktan sonra gelir.
  const place = book.items.findIndex((item) => item.isContents);
  const previous = book.items[place - 1];
  const next = book.items[place + 1];

  return (
    <ReadingRoom trace={traceOf(book.genre)}>
      <main className={styles.contents}>
        <nav aria-label="Kitap üst menüsü">
          <Link href={bookPagePath(slug, returnPath)}>← Eser sayfası</Link>
          <Link href={link(`/oku/${slug}/kapak`)}>Kapak</Link>
        </nav>
        <div className={styles.paper}>
          <p className={styles.label}>İlkOku · Yazar yayını</p>
          <h1>İçindekiler</h1>
          <p>{book.title}</p>
          <ol>
            {book.items
              .filter((item) => !item.isContents)
              .map((item) => (
                <li key={item.id}>
                  <Link href={link(item.path)}>
                    {item.label === item.title ? null : <small>{item.label}</small>}
                    <strong>{item.title}</strong>
                    <span>{item.isLocked ? "Kilitli" : (item.startPage ?? "Oku")}</span>
                  </Link>
                </li>
              ))}
          </ol>
        </div>
        <nav aria-label="Sayfa geçişi">
          {previous ? (
            <Link href={link(previous.path)}>← {previous.title}</Link>
          ) : (
            <Link href={link(`/oku/${slug}/kapak`)}>← Kapak</Link>
          )}
          {next ? <Link href={link(next.path)}>{next.title} →</Link> : null}
        </nav>
      </main>
    </ReadingRoom>
  );
}
