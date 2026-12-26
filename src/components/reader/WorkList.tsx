"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import night from "@/components/account/night.module.css";
import { Dropdown } from "@/components/ui/Dropdown";
import { ratings } from "@/lib/catalog/query";
import { shortDate } from "@/lib/format";
import { reviewLabels } from "@/lib/reader/filters";
import type { MemberWork, ReadingState } from "@/lib/reader/types";
import { withReturnPath } from "@/lib/return-path";
import { toggleFavoriteAction } from "@/server/reader/actions";

import { FavoriteButton } from "./FavoriteButton";
import { ReadingAction } from "./ReadingAction";
import { ShelfCover } from "./ShelfCover";
import styles from "./work-list.module.css";

type WorkListProps = { works: MemberWork[]; returnPath: string };

function Favorite({ work, labels }: { work: MemberWork; labels?: { add: string; remove: string } }) {
  return (
    <form action={toggleFavoriteAction}>
      <input type="hidden" name="work" value={work.id} />
      <FavoriteButton isFavorite={work.isFavorite} name={work.title} labels={labels} className={styles.button} />
    </form>
  );
}

function placeOf({ completed, completedAt, chapter }: ReadingState) {
  if (completed) return "Tamamlandı";
  return completedAt ? `Yeniden okunuyor · ${chapter.position}. bölüm` : `${chapter.position}. bölüm`;
}

function detailsOf(work: MemberWork) {
  const { reading } = work;
  return [
    { name: "Yazar", value: work.author.name },
    { name: "Yazar rumuzu", value: work.author.username ? `@${work.author.username.replace(/^@/, "")}` : "Belirtilmedi" },
    { name: "Tür", value: work.genre ?? "Belirtilmedi" },
    { name: "Hitap yaşı", value: ratings[work.rating].label },
    { name: "Bölüm", value: work.chapterCount },
    { name: "Okur", value: work.readerCount },
    { name: "Beğeni", value: work.favoriteCount },
    { name: "Yorum", value: work.commentCount },
    { name: "Editör durumu", value: reviewLabels[work.review] },
    { name: "Erişim", value: `${work.sale.label}. ${work.sale.detail}` },
    { name: "Yayımlanma", value: shortDate(work.publishedAt) },
    { name: "Son güncelleme", value: shortDate(work.updatedAt) },
    { name: "Okuma ilerlemesi", value: reading ? `%${reading.percent}` : "Başlanmadı" },
    { name: "Son okunan bölüm", value: reading ? `${reading.chapter.position}. ${reading.chapter.title}` : "—" },
  ];
}

/** Eser satırları. "Detay", eserin bütün bilgisini yandan açılan pencerede gösterir. */
export function WorkList({ works, returnPath }: WorkListProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opened = works.find(({ id }) => id === openId);

  const open = (work: MemberWork) => {
    setOpenId(work.id);
    dialog.current?.showModal();
  };

  return (
    <>
      <div className={styles.list}>
        <div className={styles.head} aria-hidden="true">
          <span>Eser</span>
          <span>Tür / Yaş</span>
          <span>İlerleme</span>
          <span>Bilgi</span>
          <span>İşlem</span>
        </div>
        <ul>
          {works.map((work) => (
            <li key={work.id} className={styles.row}>
              <div className={styles.work}>
                <ShelfCover work={work} className={styles.cover} />
                <div>
                  <h3>
                    <Link href={withReturnPath(`/kitap/${work.slug}`, returnPath)}>{work.title}</Link>
                  </h3>
                  <p>
                    <span>{work.author.name}</span>
                    <span>{work.chapterCount} bölüm</span>
                    <span>{work.sale.label}</span>
                  </p>
                </div>
              </div>
              <div className={styles.kind}>
                <strong>{work.genre ?? "Türsüz"}</strong>
                <span>{ratings[work.rating].short}</span>
              </div>
              <div className={styles.progress}>
                {work.reading ? (
                  <>
                    <strong>%{work.reading.percent}</strong>
                    <progress max={100} value={work.reading.percent} aria-label={`${work.title} okuma ilerlemesi`} />
                    <small>{placeOf(work.reading)}</small>
                  </>
                ) : (
                  <span>Başlanmadı</span>
                )}
              </div>
              <Dropdown className={styles.info} label={`${work.title}: hızlı bilgi`} summary="i">
                <div>
                  <p className={night.eyebrow}>Hızlı bilgi</p>
                  <dl>
                    <dt>Okur</dt>
                    <dd>{work.readerCount}</dd>
                    <dt>Beğeni</dt>
                    <dd>{work.favoriteCount}</dd>
                    <dt>Yorum</dt>
                    <dd>{work.commentCount}</dd>
                    <dt>Editör</dt>
                    <dd>{reviewLabels[work.review]}</dd>
                  </dl>
                </div>
              </Dropdown>
              <div className={styles.actions}>
                <button type="button" className={styles.button} aria-label={`${work.title}: detay`} onClick={() => open(work)}>
                  Detay
                </button>
                <Favorite work={work} />
                <ReadingAction work={work} returnPath={returnPath} className={styles.primary} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialog}
        className={styles.detail}
        aria-labelledby="detay-basligi"
        onClose={() => setOpenId(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        {opened ? (
          <div>
            <header>
              <ShelfCover work={opened} className={styles.cover} />
              <div>
                <p className={night.eyebrow}>Eser detayı</p>
                <h2 id="detay-basligi">{opened.title}</h2>
                <p>{opened.author.name}</p>
              </div>
              <button type="button" className={styles.button} aria-label="Detayı kapat" onClick={() => dialog.current?.close()}>
                ×
              </button>
            </header>
            <p className={styles.description}>
              {opened.description ?? "Yazar bu eser için henüz bir tanıtım metni eklemedi."}
            </p>
            <dl>
              {detailsOf(opened).map(({ name, value }) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <footer>
              <Link className={styles.button} href={withReturnPath(`/kitap/${opened.slug}`, returnPath)}>
                Eser Sayfası
              </Link>
              <Link className={styles.button} href={withReturnPath(`/kitap/${opened.slug}/pasaport`, returnPath)}>
                Eser Pasaportu
              </Link>
              <Favorite work={opened} labels={{ add: "Favoriye Ekle", remove: "Favoriden Çıkar" }} />
              <ReadingAction work={opened} returnPath={returnPath} className={styles.primary} />
            </footer>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
