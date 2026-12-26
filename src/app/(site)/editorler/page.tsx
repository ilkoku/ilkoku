import Link from "next/link";

import styles from "@/components/editors/editors.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import site from "@/components/ui/site.module.css";
import { initials } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { absoluteUrl, breadcrumbs, website } from "@/lib/structured-data";
import { getEditors } from "@/server/catalog/editors";
import { siteText } from "@/server/content/texts";

/** Yeni onaylanan editör hemen görünsün diye her istekte okunur. */
export const dynamic = "force-dynamic";

/** Listede hiç editör yokken arama motorlarına kapalıdır. */
export async function generateMetadata() {
  const { editorsPage: page } = await siteText("editors");
  return pageMetadata({
    title: page.seoTitle,
    description: page.seoDescription,
    path: page.path,
    indexed: (await getEditors()).length > 0,
  });
}

type Editor = Awaited<ReturnType<typeof getEditors>>[number];

const EditorCard = ({ editor: { name, bio, genres, completed } }: { editor: Editor }) => (
  <li>
    <span aria-hidden="true">{initials(name)}</span>
    <div>
      <h3>{name}</h3>
      {completed > 0 ? <small>{completed} tamamlanmış inceleme</small> : null}
      {bio ? <p>{bio}</p> : null}
      <ul aria-label="Uzmanlık türleri">
        {genres.map((genre) => (
          <li key={genre}>{genre}</li>
        ))}
      </ul>
    </div>
  </li>
);

export default async function EditorsPage() {
  const { editorsPage: page } = await siteText("editors");
  const editors = await getEditors();
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "İlkOku editörleri",
            description: page.seoDescription,
            url: absoluteUrl(page.path),
            inLanguage: "tr-TR",
            isPartOf: website,
          },
          breadcrumbs([{ name: "Editörler", path: page.path }]),
        ]}
      />

      <section className={styles.hero}>
        <div>
          <p className={site.eyebrow}>{page.eyebrow}</p>
          <h1 className={styles.title}>{page.title}</h1>
          <p className={styles.lead}>{page.description}</p>
          <div className={site.actions}>
            <Link className={site.primary} href="/editorler-icin">
              Editörler için nasıl çalışır <span aria-hidden="true">→</span>
            </Link>
            <Link className={site.secondary} href="/editoryal-standartlar">Editoryal standartları incele</Link>
          </div>
        </div>
        <aside className={styles.note}>
          <span aria-hidden="true">✦</span>
          <div>
            <strong>{page.note.title}</strong>
            <p>{page.note.text}</p>
          </div>
        </aside>
      </section>

      <section className={styles.directory} id="editor-listesi" aria-labelledby="editor-listesi-basligi">
        <div className={site.shell}>
          <header className={styles.heading}>
            <div>
              <p className={site.eyebrow}>{page.list.eyebrow}</p>
              <h2 className={site.title} id="editor-listesi-basligi">{page.list.title}</h2>
            </div>
            <span>{editors.length} editör</span>
          </header>

          {editors.length > 0 ? (
            <>
              <ul className={styles.editors}>
                {editors.map((editor) => (
                  <EditorCard key={editor.id} editor={editor} />
                ))}
              </ul>
              <aside className={styles.invite}>
                <div>
                  <strong>{page.invite.title}</strong>
                  <p>{page.invite.text}</p>
                </div>
                <Link className={site.primary} href="/kayit?rol=editor">
                  Editör olarak katıl <span aria-hidden="true">→</span>
                </Link>
              </aside>
            </>
          ) : (
            <div className={styles.empty}>
              <div>
                <p className={styles.eyebrow}>{page.empty.eyebrow}</p>
                <h3>{page.empty.title}</h3>
                <p>{page.empty.text}</p>
              </div>
              <div className={styles.links}>
                <Link className={site.primary} href="/kayit?rol=editor">
                  Editör olarak katıl <span aria-hidden="true">→</span>
                </Link>
                <Link className={site.secondary} href="/editorler-icin">Editörler için sayfası</Link>
                <Link className={site.secondary} href="/nasil-calisir">Eser yolculuğunu gör</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
