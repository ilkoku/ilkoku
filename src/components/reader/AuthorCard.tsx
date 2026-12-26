import Link from "next/link";
import type { ReactNode } from "react";

import { ratings } from "@/lib/catalog/query";
import { initials } from "@/lib/format";
import { reviewLabels } from "@/lib/reader/filters";
import type { MemberAuthor } from "@/lib/reader/types";
import { withReturnPath } from "@/lib/return-path";
import { toggleFavoriteAuthorAction } from "@/server/reader/actions";

import { FavoriteButton } from "./FavoriteButton";
import styles from "./author-card.module.css";

type AuthorProps = {
  author: MemberAuthor;
  returnPath: string;
  isSelf?: boolean;
  /** Okurun favori düğmesinin yerine geçen işlemler; `null` hiç düğme koymaz. */
  actions?: ReactNode;
  /** Kartın etiketleri; yoksa son eserin türü, yaşı ve editör durumu. */
  chips?: string[];
};

const aliasOf = ({ username }: MemberAuthor) => (username ? `@${username}` : "İlkOku yazarı");

function Actions({ author, returnPath, isSelf = false, actions }: AuthorProps) {
  return (
    <footer>
      <Link className={styles.showcase} href={withReturnPath(`/yazarlar/${author.id}`, returnPath)}>
        Yazar vitrini
      </Link>
      {isSelf ? (
        <span>Bu sensin</span>
      ) : actions === undefined ? (
        <form action={toggleFavoriteAuthorAction}>
          <input type="hidden" name="author" value={author.id} />
          <FavoriteButton
            isFavorite={author.isFavorite}
            name={author.name}
            labels={{ add: "Favorile", remove: "Favoriden Çıkar" }}
            className={styles.favorite}
          />
        </form>
      ) : (
        actions
      )}
    </footer>
  );
}

export function AuthorCard(props: AuthorProps) {
  const { author, returnPath } = props;
  const { latestWork, metrics } = author;
  const chips = props.chips ?? [...author.genres, ratings[latestWork.rating].short, reviewLabels[latestWork.review]];
  const counts = [
    { name: "Eser", value: metrics.works },
    { name: "Okur", value: metrics.readers },
    { name: "Beğeni", value: metrics.favorites },
    { name: "Yorum", value: metrics.comments },
  ];

  return (
    <article className={styles.card}>
      <header>
        <span className={styles.avatar} aria-hidden="true">
          {initials(author.name)}
        </span>
        <div>
          <h3>{author.name}</h3>
          <p>{aliasOf(author)}</p>
        </div>
        <strong>{author.matchCount} eşleşen</strong>
      </header>
      <p className={styles.bio}>{author.bio ?? "Yazar henüz kısa bir tanıtım eklemedi."}</p>
      <dl>
        {counts.map(({ name, value }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <ul>
        {chips.map((chip) => (
          <li key={chip}>{chip}</li>
        ))}
      </ul>
      <Link className={styles.latest} href={withReturnPath(`/kitap/${latestWork.slug}`, returnPath)}>
        <span>
          <small>Son eşleşen eser</small>
          <strong>{latestWork.title}</strong>
          {latestWork.genre}
        </span>
        <span aria-hidden="true">→</span>
      </Link>
      <Actions {...props} />
    </article>
  );
}

/** Favori yazarlar listesinin satırı. */
export function AuthorRow(props: AuthorProps) {
  const { author } = props;
  return (
    <article className={styles.row}>
      <span className={styles.avatar} aria-hidden="true">
        {initials(author.name)}
      </span>
      <div>
        <h3>{author.name}</h3>
        <p>
          {aliasOf(author)} · {author.matchCount} eşleşen eser
        </p>
        <p>Son eşleşen eser: {author.latestWork.title}</p>
      </div>
      <Actions {...props} />
    </article>
  );
}
