import styles from "@/components/guides/article.module.css";
import { GuideSectionView } from "@/components/guides/GuideSectionView";
import { InlineText } from "@/components/content/RichText";
import site from "@/components/ui/site.module.css";
import type { CustomPage } from "@/content/custom-page";

/** Ek sayfa; bölümleri rehberlerle aynı görünür. */
export const CustomArticle = ({ page }: { page: CustomPage }) => (
  <div className={site.page}>
    <article className={`${styles.article} ${styles.standalone}`}>
      <header className={styles.section}>
        <div className={styles.hero}>
          <div>
            <h1>{page.title}</h1>
            <p className={styles.lead}><InlineText text={page.summary} /></p>
          </div>
        </div>
      </header>
      {page.sections.map((section, index) => (
        <GuideSectionView key={index} section={section} />
      ))}
    </article>
  </div>
);
