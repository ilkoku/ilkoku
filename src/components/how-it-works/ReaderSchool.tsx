import Link from "next/link";

import { LinkCards } from "@/components/audience/LinkGrid";
import { SectionHeading } from "@/components/audience/SectionHeading";
import { readingSchool } from "@/lib/lessons";
import { siteText } from "@/server/content/texts";

import styles from "./how-it-works.module.css";

/** Sayfa sonu: sekiz okur eğitimi ve sitenin diğer alanları. */
export async function ReaderSchool() {
  const { readerSchool, related } = await siteText("howItWorks");

  return (
    <section className={styles.school}>
      <SectionHeading {...readerSchool} />
      <ul className={styles.lessons}>
        {readingSchool.lessons.map((lesson) => (
          <li key={lesson.href}>
            <Link href={lesson.href} prefetch={false}>
              <strong>{lesson.title}</strong>
              <span>{lesson.summary}</span>
              <em>Eğitime başla <span aria-hidden="true">→</span></em>
            </Link>
          </li>
        ))}
      </ul>
      <header className={styles.relatedHeading}>
        <h3 className={styles.subtitle}>{related.title}</h3>
        <p>{related.text}</p>
      </header>
      <LinkCards items={related.items} />
    </section>
  );
}
