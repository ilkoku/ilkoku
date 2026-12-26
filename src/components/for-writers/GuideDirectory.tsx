import Link from "next/link";

import { SectionHeading } from "@/components/audience/SectionHeading";
import { getGuidesByHub, hubs } from "@/lib/writing-school";
import { siteText } from "@/server/content/texts";

import styles from "./directory.module.css";

/** 85 rehberin tamamı: solda kategori menüsü, sağda kategoriler. */
export async function GuideDirectory() {
  const { directory } = await siteText("forWriters");

  return (
    <section className={styles.directory} id="egitim">
      <SectionHeading {...directory} />
      <div className={styles.layout}>
        <nav className={styles.menu} aria-label="Eğitim kategorileri">
          <ul>
            {hubs.map((hub) => (
              <li key={hub.slug}><a href={`#rehber-${hub.slug}`}>{hub.title}</a></li>
            ))}
          </ul>
        </nav>
        <div className={styles.list}>
          {hubs.map((hub) => (
            <article key={hub.slug} id={`rehber-${hub.slug}`}>
              <h3><Link href={hub.href} prefetch={false}>{hub.title}</Link></h3>
              <p>{hub.cardText}</p>
              <ul>
                {getGuidesByHub(hub.slug).map((guide) => (
                  <li key={guide.slug}><Link href={guide.href} prefetch={false}>{guide.title}</Link></li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
