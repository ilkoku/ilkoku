import Link from "next/link";

import { AuthorFavorite } from "@/components/reader/AuthorFavorite";
import site from "@/components/ui/site.module.css";
import type { PublicWork } from "@/lib/catalog";
import { initials } from "@/lib/format";
import { withReturnPath } from "@/lib/return-path";
import { getAuthorBio } from "@/server/catalog/listing";

import styles from "./book.module.css";

type BookAuthorProps = { author: PublicWork["author"]; returnPath: string; hasShowcase: boolean };

/** Kitabın yanındaki yazar kutusu. */
export async function BookAuthor({ author, returnPath, hasShowcase }: BookAuthorProps) {
  return (
    <aside className={styles.author} aria-label="Yazar bilgileri">
      <p className={styles.eyebrow}>Yazar</p>
      <div>
        <span aria-hidden="true">{initials(author.name)}</span>
        <strong>{author.name}</strong>
      </div>
      <p>{(await getAuthorBio(author.id)) ?? "Yazar henüz kendini tanıtan bir yazı eklemedi."}</p>
      {hasShowcase ? <Link href={withReturnPath(`/yazarlar/${author.id}`, returnPath)}>Yazarın sayfası →</Link> : null}
      <AuthorFavorite authorId={author.id} name={author.name} className={site.secondary} />
    </aside>
  );
}
