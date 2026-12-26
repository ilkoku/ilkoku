import Link from "next/link";

import { hubs } from "@/lib/writing-school";
import { siteText } from "@/server/content/texts";

import styles from "./home.module.css";

export async function WritingSchool() {
  const { writingSchool } = await siteText("home");

  return (
    <section className={styles.school} id="yazarlik-okulu">
      <div className={styles.shell}>
        <header className={styles.heading}>
          <p className={styles.eyebrow}>{writingSchool.eyebrow}</p>
          <h2 className={styles.title}>{writingSchool.title}</h2>
          <p>{writingSchool.text}</p>
        </header>
        <ul className={styles.schoolGrid}>
          {hubs.map((hub) => (
            <li key={hub.slug}>
              <Link href={hub.href} prefetch={false}>
                <strong>{hub.title}</strong>
                <span>{hub.cardText}</span>
              </Link>
            </li>
          ))}
        </ul>
        <nav className={styles.guides} aria-label="Öne çıkan yazarlık rehberleri">
          <p>{writingSchool.guidesTitle}</p>
          <ul className={styles.chips}>
            {writingSchool.guides.map((guide) => (
              <li key={guide.href}>
                <Link href={guide.href} prefetch={false}>{guide.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
