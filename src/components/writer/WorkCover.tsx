import styles from "./work-cover.module.css";

type WorkCoverProps = { work: { title: string; coverUrl: string | null } };

/** Yazarın listelerindeki kapak; kapak yüklenmemişse başlığından yapılır. */
export function WorkCover({ work }: WorkCoverProps) {
  return (
    <span className={styles.cover} aria-hidden="true">
      {work.coverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={work.coverUrl} alt="" loading="lazy" />
      ) : (
        <>
          <span>✦</span>
          <strong>{work.title}</strong>
          <small>İlkOku</small>
        </>
      )}
    </span>
  );
}
