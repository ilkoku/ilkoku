import Link from "next/link";

import site from "@/components/ui/site.module.css";
import type { PublicWork } from "@/lib/catalog";
import { ratings } from "@/lib/catalog/query";
import { dateTime } from "@/lib/format";

import styles from "./passport.module.css";
import { VersionTable } from "./VersionTable";

type PassportProps = {
  work: PublicWork;
  state: { label: string; isPublic: boolean };
  back: { href: string; label: string };
};

/** Eserin kayıt, sürüm ve bütünlük bilgileri; okura ve eserin yazarına aynı düzende gösterilir. */
export function Passport({ work, state, back }: PassportProps) {
  const { passport } = work;

  const identity = [
    { name: "Eser kimliği", value: passport.workId },
    { name: "Yazar kimliği", value: work.author.id, note: "İlkOku Yazarı" },
    { name: "Sahiplik damgası", value: passport.stampCode ?? "Henüz damga yok" },
    {
      name: "Bütünlük durumu",
      value:
        passport.verified === undefined
          ? "Karşılaştırma yapılamadı"
          : passport.verified
            ? "İlk kayıt sağlam"
            : "İlk kayıt damgayla uyuşmuyor",
    },
  ];
  const counts = [
    { name: "Toplam kelime", value: work.wordCount },
    { name: "Bölüm", value: work.chapters.length },
    { name: "Sürüm", value: passport.versions.length },
    { name: "Okuyucu", value: passport.readerCount },
    { name: "Favori", value: passport.favoriteCount },
    { name: "Yorum", value: work.commentCount ?? work.comments.length },
  ];
  const details = [
    { name: "İlkOku’ya kaydı", value: dateTime(work.createdAt) },
    { name: "Son eser güncellemesi", value: dateTime(work.updatedAt) },
    { name: "Damga tarihi", value: passport.stampedAt ? dateTime(passport.stampedAt) : "—" },
    { name: "Yayın tarihi", value: state.isPublic ? dateTime(work.publishedAt) : "Henüz yayımlanmadı" },
    { name: "Durum", value: state.label },
    { name: "Görünürlük", value: state.isPublic ? "Herkese açık" : "Yalnızca yazar" },
    { name: "Tür", value: work.genre },
    { name: "Hitap yaşı", value: ratings[work.rating].label },
    { name: "Dil", value: "Türkçe" },
  ];
  const hashes = [
    { name: "İlk kaydın parmak izi", value: passport.versions.at(0)?.hash },
    { name: "Saklanan son sürümün parmak izi", value: passport.versions.at(-1)?.hash },
    { name: "Eserin bugünkü parmak izi", value: passport.currentHash },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.hero}>
          <div>
            <p className={styles.eyebrow}>İlkOku eser güvenliği</p>
            <h1 className={styles.title}>Eser Pasaportu</h1>
            <p className={styles.lead}>
              “{work.title}” ne zaman kaydedildi, metni ne zaman değişti, kimler inceledi: hepsi burada.
            </p>
          </div>
          <Link className={site.secondary} href={back.href}>{back.label}</Link>
        </header>

        <dl className={styles.identity}>
          {identity.map((item) => (
            <div key={item.name}>
              <dt>{item.name}</dt>
              <dd>{item.value}</dd>
              {item.note ? <dd>{item.note}</dd> : null}
            </div>
          ))}
        </dl>

        <dl className={styles.counts}>
          {counts.map((item) => (
            <div key={item.name}>
              <dt>{item.name}</dt>
              <dd>{item.value.toLocaleString("tr-TR")}</dd>
            </div>
          ))}
        </dl>

        <div className={styles.pair}>
          <section className={styles.panel}>
            <p className={styles.eyebrow}>Kayıt bilgileri</p>
            <h2>Eser ve kanıt tarihleri</h2>
            <dl className={styles.details}>
              {details.map((item) => (
                <div key={item.name}>
                  <dt>{item.name}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={styles.panel}>
            <p className={styles.eyebrow}>İçerik bütünlüğü</p>
            <h2>Metnin parmak izleri</h2>
            <p className={styles.note}>
              Parmak izi, eserin metninden hesaplanan bir koddur (SHA-256). Metinde tek harf değişse kod da değişir;
              ilk kaydın sonradan değiştirilmediği böyle anlaşılır.
            </p>
            <dl className={styles.hashes}>
              {hashes.map((item) => (
                <div key={item.name}>
                  <dt>{item.name}</dt>
                  <dd>
                    <code>{item.value ?? "Kayıt bulunmuyor"}</code>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <section className={styles.panel}>
          <p className={styles.eyebrow}>Sürüm geçmişi</p>
          <h2>Saklanan sürümler</h2>
          <VersionTable versions={passport.versions} />
        </section>

        <div className={styles.pair}>
          <section className={styles.panel}>
            <p className={styles.eyebrow}>Profesyonel inceleme</p>
            <h2>Editör geçmişi</h2>
            {passport.editors.length > 0 ? (
              passport.editors.map((editor) => (
                <div key={editor.stage} className={styles.entry}>
                  <strong>{editor.name}</strong>
                  <span>{editor.stage}. Editör</span>
                  <span>{editor.status}</span>
                </div>
              ))
            ) : (
              <p className={styles.entry}>Henüz editör görevi bulunmuyor.</p>
            )}
          </section>

          <section className={styles.panel}>
            <p className={styles.eyebrow}>Yayın süreci</p>
            <h2>Yayınevi hareketleri</h2>
            {passport.publishers === null ? (
              <p className={styles.entry}>Yayınevi başvuruları yalnız yazara gösterilir.</p>
            ) : passport.publishers.length > 0 ? (
              passport.publishers.map((publisher) => (
                <div key={publisher.submittedAt} className={styles.entry}>
                  <strong>{publisher.name}</strong>
                  <span>{publisher.status}</span>
                  <time dateTime={publisher.submittedAt}>{dateTime(publisher.submittedAt)}</time>
                </div>
              ))
            ) : (
              <p className={styles.entry}>Henüz yayınevi başvurusu bulunmuyor.</p>
            )}
          </section>
        </div>

        <section className={styles.panel}>
          <p className={styles.eyebrow}>Kayıt geçmişi</p>
          <h2>Eserin adımları</h2>
          {passport.events.length === 0 ? <p className={styles.entry}>Henüz kayıtlı bir adım yok.</p> : null}
          <ol className={styles.events}>
            {passport.events.map((event) => (
              <li key={event.createdAt + event.label}>
                <strong>{event.label}</strong>
                <time dateTime={event.createdAt}>{dateTime(event.createdAt)}</time>
              </li>
            ))}
          </ol>
        </section>

        <footer className={styles.legal}>
          <strong>Hukuki bilgilendirme</strong>
          <p>
            Bu pasaport bir telif tescil belgesi değildir. İlkOku platformundaki kayıt zamanını, sürüm
            geçmişini ve içerik bütünlüğü göstergelerini sunar. Eser sahipliği yazarda kalır.
          </p>
        </footer>
      </div>
    </div>
  );
}
