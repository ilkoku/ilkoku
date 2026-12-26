import styles from "./shelf-cover.module.css";

type ShelfCoverProps = { work: { title: string; coverUrl: string | null }; className?: string };

/** Listelerdeki kapak: yazarın yüklediği, yoksa kitap sayfasındaki sade kapağın küçüğü. Eserin adı yanında yazar. */
export function ShelfCover({ work: { title, coverUrl }, className = "" }: ShelfCoverProps) {
  return (
    <span className={`${styles.cover} ${className}`} aria-hidden="true">
      {coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={coverUrl} alt="" loading="lazy" />
      ) : (
        <span className={styles.plain}>
          <small>İlkOku özgün eser</small>
          <strong>{title}</strong>
          <small>Bir İlkOku eseri</small>
        </span>
      )}
    </span>
  );
}
