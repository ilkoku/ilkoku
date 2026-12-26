import Link from "next/link";

import site from "@/components/ui/site.module.css";
import { siteText } from "@/server/content/texts";

import styles from "./example-showcase.module.css";

/** Yayımlanan bir eserin nasıl görüneceğini anlatan, örnek olduğu açıkça yazılı vitrin. */
export async function ExampleShowcase() {
  const { cta, eyebrow, text, title, works } = (await siteText("works")).exampleShowcase;

  return (
    <section className={styles.showcase} aria-labelledby="ornek-vitrin-basligi">
      <div className={site.shell}>
        <header className={styles.intro}>
          <div>
            <p className={site.eyebrow}>{eyebrow}</p>
            <h2 className={site.title} id="ornek-vitrin-basligi">{title}</h2>
          </div>
          <p>{text}</p>
        </header>

        <div className={styles.grid}>
          {works.map((work) => (
            <article key={work.title} className={styles.card}>
              <div className={styles.cover} data-tone={work.tone}>
                <span>{work.genre}</span>
                <strong>{work.title}</strong>
                <small>İlkOku örnek vitrini</small>
              </div>
              <div className={styles.body}>
                <span>Örnek içerik</span>
                <h3>{work.title}</h3>
                <p>{work.hook}</p>
                <small>{work.detail}</small>
              </div>
            </article>
          ))}
        </div>

        <div className={styles.cta}>
          <div>
            <strong>{cta.title}</strong>
            <p>{cta.text}</p>
          </div>
          <div className={site.actions}>
            <Link className={site.primary} href={cta.primary.href}>{cta.primary.label}</Link>
            <Link className={site.secondary} href={cta.secondary.href}>{cta.secondary.label}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
