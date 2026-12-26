import { EditorWorks } from "@/components/editor/EditorWorks";
import styles from "@/components/editor/reviews.module.css";
import { EmptyState } from "@/components/writer/EmptyState";
import { WriterHero } from "@/components/writer/WriterHero";
import { editorEyebrow, poolPage as page } from "@/content/editor";
import { requireEditor } from "@/server/editor/access";
import { getPools } from "@/server/editor/pool";

export const metadata = { title: page.seoTitle };

export default async function PoolPage() {
  const { user, age } = await requireEditor(page.path);
  const pools = await getPools(user.id);

  return (
    <>
      <WriterHero eyebrow={editorEyebrow} title={page.title} text={page.text} isPlain />
      {(["first", "second"] as const).map((stage) => {
        const { title, text, empty } = page[stage];
        return (
          <section key={stage} className={styles.section} aria-labelledby={`havuz-${stage}`}>
            <header>
              <h2 id={`havuz-${stage}`}>{title}</h2>
              <p>{text}</p>
            </header>
            {pools[stage].length > 0 ? (
              <EditorWorks works={pools[stage]} returnPath={page.path} claim={stage} {...age} />
            ) : (
              <EmptyState icon="✦" {...empty} />
            )}
          </section>
        );
      })}
    </>
  );
}
