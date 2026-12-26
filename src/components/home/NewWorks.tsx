import Link from "next/link";

import { getWorks } from "@/server/catalog/listing";

import styles from "./home.module.css";

async function getNewWorks() {
  try {
    return (await getWorks({ sort: "newest" })).works.slice(0, 6);
  } catch (error) {
    // Ana sayfa veritabanı kapalıyken de açılır.
    console.error("Yeni eserler okunamadı", error);
    return [];
  }
}

/** En yeni eserlere kısayol; yayında eser yoksa bölüm hiç çizilmez. */
export async function NewWorks() {
  const works = await getNewWorks();
  if (works.length === 0) return null;

  return (
    <section className={styles.works} id="yeni-eserler" aria-labelledby="yeni-eserler-basligi">
      <div className={styles.shell}>
        <header className={styles.heading}>
          <p className={styles.eyebrow}>Yeni eserler</p>
          <h2 id="yeni-eserler-basligi" className={styles.title}>
            Okumaya açık eserler.
          </h2>
        </header>
        <ul className={styles.covers}>
          {works.map((work) => (
            <li key={work.slug}>
              <Link href={`/kitap/${work.slug}`}>
                <strong>{work.title}</strong> <span>{work.author.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
