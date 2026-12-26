import Link from "next/link";

import { siteText } from "@/server/content/texts";

import styles from "./home.module.css";

export async function Passport() {
  const { passport } = await siteText("home");

  return (
    <section className={styles.passport} id="eser-pasaportu">
      <div className={styles.shell}>
        <header className={styles.heading}>
          <p className={styles.eyebrow}>{passport.eyebrow}</p>
          <h2 className={styles.title}>{passport.title}</h2>
          <p>{passport.text}</p>
        </header>

        <figure className={styles.record} aria-label="Örnek Eser Pasaportu görünümü">
          <div className={styles.recordHead}>
            <p>
              <strong>Eser Pasaportu</strong> <small>Örnek görünüm</small>
            </p>
            <p className={styles.recordStatus}>
              Süreç kaydı <strong>Aktif</strong>
            </p>
          </div>
          <dl className={styles.numbers}>
            {passport.numbers.map((item) => (
              <div key={item.label}>
                <dd>{item.value}</dd>
                <dt>{item.label}</dt>
              </div>
            ))}
          </dl>
          <ol className={styles.timeline}>
            {passport.timeline.map((item) => (
              <li key={item.label}>
                <b>{item.label}</b>
                <small>{item.status}</small>
              </li>
            ))}
          </ol>
          <figcaption>İlkOku · Eser kaydı</figcaption>
        </figure>

        <ul className={styles.checks}>
          {passport.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <div className={styles.actions}>
          <Link href={passport.action.href} className={styles.primary} data-cta="home_passport">
            {passport.action.label} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
