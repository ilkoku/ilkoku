import styles from "@/components/lessons/lesson.module.css";
import { LessonHero } from "@/components/lessons/LessonHero";
import { LessonLinks } from "@/components/lessons/LessonLinks";
import { LessonSectionView } from "@/components/lessons/LessonSectionView";
import { JsonLd } from "@/components/seo/JsonLd";
import { readingSchool } from "@/lib/lessons";
import { pageMetadata } from "@/lib/metadata";
import { absoluteUrl, breadcrumbs, website } from "@/lib/structured-data";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { forReaders } = await siteText("forReaders");
  const { path, seoDescription, seoTitle } = forReaders;
  return pageMetadata({ title: seoTitle, description: seoDescription, path });
}

const lessonLinks = readingSchool.lessons.map(({ href, title, summary }) => ({ href, title, text: summary }));

export default async function ForReadersPage() {
  const { forReaders, readerSections } = await siteText("forReaders");
  const { path, seoDescription, hero, directory } = forReaders;

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "İlkOku Okurluk Okulu",
      description: seoDescription,
      inLanguage: "tr-TR",
      url: absoluteUrl(path),
      isPartOf: website,
      mainEntity: {
        "@type": "ItemList",
        name: "Okurluk Okulu eğitimleri",
        itemListElement: readingSchool.lessons.map((lesson, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: lesson.title,
          url: absoluteUrl(lesson.href),
        })),
      },
    },
    breadcrumbs([readingSchool.home]),
  ];

  return (
    <div className={styles.home}>
      <JsonLd data={structuredData} />
      <LessonHero {...hero} />
      <div className={styles.homeLesson}>
        <section className={styles.open}>
          <p className={styles.eyebrow}>{directory.eyebrow}</p>
          <h2>{directory.title}</h2>
          <p className={styles.text}>{directory.text}</p>
          <LessonLinks items={lessonLinks} large />
        </section>
        {readerSections.map((section) => (
          <LessonSectionView key={section.eyebrow} section={section} />
        ))}
      </div>
    </div>
  );
}
