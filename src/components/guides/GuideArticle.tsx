import Image from "next/image";

import { guideImageUrl, type Guide, type GuideContent } from "@/lib/writing-school";

import styles from "./article.module.css";
import { GuideSectionView } from "./GuideSectionView";

export function GuideArticle({ guide, content }: { guide: Guide; content: GuideContent }) {
  const { image } = content;

  return (
    <article className={styles.article}>
      <header className={styles.section}>
        <div className={styles.hero}>
          <div>
            <p className={styles.badge}>Yazarlar İçin · {guide.category}</p>
            <h1>{guide.title}</h1>
            <p className={styles.lead}>{content.summary}</p>
          </div>
          {image ? (
            <Image
              src={guideImageUrl(image)}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="(max-width: 1024px) 90vw, 460px"
              priority
            />
          ) : null}
        </div>
      </header>
      {content.sections.map((section, index) => (
        <GuideSectionView key={index} section={section} />
      ))}
    </article>
  );
}
