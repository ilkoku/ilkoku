import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import night from "@/components/account/night.module.css";
import { ActionButton } from "@/components/writer/ActionButton";
import { CoverControl } from "@/components/writer/CoverControl";
import desk from "@/components/writer/desk.module.css";
import { WorkCover } from "@/components/writer/WorkCover";
import { WorkForm } from "@/components/writer/WorkForm";
import { editWork as page, sections, worksDesk, workStatus } from "@/content/writer";
import { ratings } from "@/lib/catalog/query";
import { readWarnings } from "@/lib/work-content";
import { genreGroups } from "@/lib/writer/genres";
import { resumePath } from "@/lib/writer/desk-path";
import { withReturnPath } from "@/lib/return-path";
import { requireWriter } from "@/server/writer/access";
import { openBook } from "@/server/writer/book";
import { isMinor } from "@/server/writer/minor";
import { getCompletion } from "@/server/writer/completion";
import { setActiveAction, setArchivedAction, updateWorkAction } from "@/server/writer/work-actions";
import { findWorkBySlug } from "@/server/writer/works";

import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

export const metadata: Metadata = { title: page.seoTitle };

export default async function EditWorkPage({ params }: Props) {
  const { slug } = await params;
  const path = `/kitap/${slug}/duzenle`;
  const writer = await requireWriter(path);
  const work = await findWorkBySlug(writer.id, slug);
  if (!work) notFound();

  const [{ outline }, completion] = [await openBook(writer.id, work.id), await getCompletion(work.id)];
  const chapters = outline.items.filter(({ kind }) => kind === "chapter");
  const isPublished = work.status === "published";
  const shownTo = work.isActive ? "open" : "inactive";
  const facts = [
    { name: "Tür", value: work.genre ?? "Belirtilmedi" },
    { name: "Hitap yaşı", value: ratings[work.contentRating].label },
    { name: "Yayın durumu", value: workStatus[work.status] },
    { name: "Görünürlük", value: page.visibility[isPublished ? shownTo : "own"] },
    { name: "Eser erişimi", value: work.isActive ? "Aktif" : "Pasif" },
    { name: "Bölüm", value: chapters.length },
    {
      name: "Toplam kelime",
      value: chapters.reduce((total, { words }) => total + words, 0).toLocaleString("tr-TR"),
    },
    { name: "Kitap yapısı", value: `${outline.items.length} öğe` },
  ];

  return (
    <>
      <section className={styles.hero}>
        <div>
          <WorkCover work={work} />
          <CoverControl work={work} />
        </div>
        <div>
          <p className={night.eyebrow}>{page.eyebrow}</p>
          <h1>{work.title}</h1>
          {work.subtitle ? <p>{work.subtitle}</p> : null}
          <dl>
            {facts.map(({ name, value }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className={desk.links}>
            <Link className={desk.primary} href={resumePath(work.id)}>
              Yazmaya Devam Et
            </Link>
            <Link className={desk.outline} href={`/eserlerim/${work.id}/pasaport`}>
              Eser Pasaportu
            </Link>
            {isPublished && work.isActive ? (
              <Link className={desk.outline} href={withReturnPath(`/kitap/${slug}`, path)}>
                {page.reader}
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <div className={styles.columns}>
        <section className={styles.details}>
          <p className={night.eyebrow}>{page.details.eyebrow}</p>
          <h2>{page.details.title}</h2>
          <WorkForm
            action={updateWorkAction}
            submit={page.details.submit}
            genreGroups={genreGroups}
            isMinor={await isMinor(work.authorId)}
            work={{
              ...work,
              completion,
              classification: {
                rating: work.contentRating,
                warnings: readWarnings(work.contentWarnings),
                confirmed: work.contentRatingConfirmedAt !== null,
              },
            }}
          />
        </section>

        <section>
          <p className={night.eyebrow}>{page.structure.eyebrow}</p>
          <h2>{page.structure.title}</h2>
          <p>{page.structure.text}</p>
          <ol className={styles.outline}>
            {outline.items.map(({ id, kind, title, words, isAutomatic }, index) => (
              <li key={id}>
                <Link href={`/yazmaya-devam/${work.id}?parca=${id}`}>
                  <span>{index + 1}</span>
                  <span>
                    <small>{kind === "chapter" ? page.structure.chapter : sections[kind].label}</small>
                    <strong>{title}</strong>
                  </span>
                  <small>{isAutomatic ? "Otomatik" : `${words.toLocaleString("tr-TR")} kelime`}</small>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className={styles.closing} aria-labelledby="eseri-kapatmak">
        <h2 id="eseri-kapatmak">{page.closing.title}</h2>
        <p>{page.closing.inactive}</p>
        <p>{page.closing.archive}</p>
        <p>{page.closing.remove}</p>
        <div className={desk.links}>
          <ActionButton
            className={desk.outline}
            label={work.isActive ? page.deactivate : page.activate}
            question={work.isActive ? page.deactivateQuestion : undefined}
            done={work.isActive ? page.deactivated : page.activated}
            action={setActiveAction.bind(null, work.id, !work.isActive)}
          />
          {work.status === "archived" ? (
            <ActionButton
              className={desk.quiet}
              label={worksDesk.archive.restore}
              done={worksDesk.archive.restored(work.title)}
              action={setArchivedAction.bind(null, work.id, false)}
            />
          ) : (
            <ActionButton
              className={desk.quiet}
              label={worksDesk.archive.button}
              question={worksDesk.archive.confirm(work.title, isPublished)}
              done={worksDesk.archive.done(work.title)}
              action={setArchivedAction.bind(null, work.id, true)}
            />
          )}
        </div>
      </section>
    </>
  );
}
