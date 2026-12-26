import Image from "next/image";
import Link from "next/link";

import { InlineText, RichText } from "@/components/content/RichText";
import { guideImageUrl, type GuideImage, type GuideSection } from "@/lib/writing-school";

import styles from "./article.module.css";

function Picture({ image, sizes }: { image: GuideImage; sizes: string }) {
  // Yarım kalmış taslağın önizlemesinde görsel henüz seçilmemiş olabilir.
  if (!image.id) return null;
  return (
    <Image
      className={styles.picture}
      src={guideImageUrl(image)}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
    />
  );
}

function Heading({ title, intro }: { title: string; intro?: string }) {
  return (
    <header className={styles.heading}>
      <h2>{title}</h2>
      {intro ? <p>{intro}</p> : null}
    </header>
  );
}

/** Rehber metnindeki her bölüm türünün tek çizim yeri. */
export function GuideSectionView({ section }: { section: GuideSection }) {
  switch (section.type) {
    case "text":
      return (
        <section className={styles.section}>
          <div className={styles.text}>
            <h2>{section.heading}</h2>
            <RichText text={section.body} />
          </div>
        </section>
      );

    case "split":
      return (
        <section className={styles.section}>
          <div className={styles.split} data-image-side={section.imageSide}>
            <div>
              <h2>{section.heading}</h2>
              <RichText text={section.body} />
            </div>
            <Picture image={section.image} sizes="(max-width: 1024px) 90vw, 420px" />
          </div>
        </section>
      );

    case "image":
      return (
        <section className={styles.section}>
          <figure>
            <Picture image={section.image} sizes="(max-width: 1024px) 95vw, 920px" />
            {section.caption ? <figcaption>{section.caption}</figcaption> : null}
          </figure>
        </section>
      );

    case "cards":
    case "steps": {
      const List = section.type === "steps" ? "ol" : "ul";
      return (
        <section className={styles.section}>
          <Heading title={section.heading} intro={section.intro} />
          <List className={section.type === "steps" ? styles.steps : styles.cards}>
            {section.items.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p><InlineText text={item.text} /></p>
              </li>
            ))}
          </List>
        </section>
      );
    }

    case "table":
      return (
        <section className={styles.section}>
          <Heading title={section.heading} />
          <div className={styles.table} role="region" aria-label={section.heading} tabIndex={0}>
            <table>
              <thead>
                <tr>
                  {section.columns.map((column) => (
                    <th key={column} scope="col">{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {section.rows.map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell, index) => (
                      <td key={index}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );

    case "quote":
      return (
        <section className={styles.section}>
          <blockquote className={styles.quote}>
            <p>“{section.quote}”</p>
            <footer>— {section.attribution}</footer>
          </blockquote>
        </section>
      );

    case "faq":
      return (
        <section className={styles.section}>
          <Heading title={section.heading} />
          <div className={styles.faq}>
            {section.items.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      );

    case "cta":
      return (
        <section className={styles.section}>
          <div className={styles.cta}>
            <h2>{section.heading}</h2>
            <p><InlineText text={section.text} /></p>
            <Link className={styles.ctaLink} href={section.href} prefetch={false}>{section.label}</Link>
          </div>
        </section>
      );
  }
}
