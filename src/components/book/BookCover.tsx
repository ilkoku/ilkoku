import Image from "next/image";

import styles from "./cover.module.css";

type BookCoverProps = { work: { title: string; coverUrl?: string | null }; compact?: boolean };

/** Yazarın yüklediği kapak; kapak yoksa başlıktan üretilen sade kapak. */
export function BookCover({ work, compact = false }: BookCoverProps) {
  return (
    <div className={styles.cover} data-compact={compact ? "" : undefined}>
      {work.coverUrl ? (
        <Image
          src={work.coverUrl}
          alt={`${work.title} kapak görseli`}
          width={1024}
          height={1536}
          priority={!compact}
          sizes={compact ? "112px" : "(max-width: 36rem) 65vw, 288px"}
        />
      ) : (
        <>
          <small>İlkOku özgün eser</small>
          <strong>{work.title}</strong>
          <span>Bir İlkOku eseri</span>
        </>
      )}
    </div>
  );
}
