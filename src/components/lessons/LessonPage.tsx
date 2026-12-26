import Link from "next/link";

import { SchoolLayout } from "@/components/content/SchoolLayout";
import { EditorialNote } from "@/components/guides/EditorialNote";
import { IntentPanel } from "@/components/guides/IntentPanel";
import { JsonLd } from "@/components/seo/JsonLd";
import type { Lesson, LessonContent, School } from "@/lib/lessons";
import { brand } from "@/lib/brand";
import { absoluteUrl, breadcrumbs, organization } from "@/lib/structured-data";

import styles from "./lesson.module.css";
import { LessonHero } from "./LessonHero";
import { LessonSectionView } from "./LessonSectionView";

type LessonPageProps = { school: School; lesson: Lesson; content: LessonContent };

function structuredData({ school, lesson, content }: LessonPageProps) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: lesson.title,
      description: content.seoDescription,
      inLanguage: "tr-TR",
      mainEntityOfPage: absoluteUrl(lesson.href),
      dateModified: content.updatedAt,
      image: absoluteUrl(brand.socialImage),
      author: organization,
      publisher: organization,
    },
    breadcrumbs([school.home, { name: lesson.title, path: lesson.href }]),
  ];
}

/** Okurluk ve Editörlük Okulu eğitimlerinin ortak sayfası. */
export function LessonPage({ school, lesson, content }: LessonPageProps) {
  const links = school.lessons.map(({ href, title, slug }) => ({ href, label: title, active: slug === lesson.slug }));
  const following = school.lessons[school.lessons.findIndex(({ slug }) => slug === lesson.slug) + 1];
  const next = content.next ?? (following && { href: following.href, label: `${following.title} eğitimine geç`, reason: following.summary });

  return (
    <SchoolLayout title={school.menuTitle} menuLabel={school.menuTitle} links={links}>
      <JsonLd data={structuredData({ school, lesson, content })} />
      <article className={styles.lesson}>
        <LessonHero
          eyebrow={`İlkOku · ${school.name}`}
          title={lesson.title}
          lead={content.lead}
          summary={content.summary}
        >
          {content.highlights ? (
            <ul className={styles.highlights}>
              {content.highlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
          {content.principle ? <p className={styles.principle}>{content.principle}</p> : null}
        </LessonHero>

        {content.intent ? <IntentPanel intent={content.intent} /> : null}

        {content.sections.map((section, index) =>
          "pair" in section ? (
            <div className={styles.pair} key={index}>
              {section.pair.map((half) => (
                <LessonSectionView key={half.eyebrow} section={half} />
              ))}
            </div>
          ) : (
            <LessonSectionView key={index} section={section} />
          ),
        )}

        {next ? (
          <nav className={styles.next} aria-label="Sıradaki eğitim">
            <h2>Bu çalışmayı bir sonraki eğitimle bağla</h2>
            <p>{next.reason}</p>
            <Link className={styles.nextLink} href={next.href}>
              {next.label} <span aria-hidden="true">→</span>
            </Link>
          </nav>
        ) : null}
      </article>
      <EditorialNote school={school.id} updatedAt={content.updatedAt} />
    </SchoolLayout>
  );
}
