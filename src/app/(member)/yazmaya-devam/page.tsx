import Link from "next/link";
import { redirect } from "next/navigation";

import styles from "@/components/writer/desk.module.css";
import { WriterHero } from "@/components/writer/WriterHero";
import { continuePage as page, workStatus } from "@/content/writer";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { dateTime } from "@/lib/format";
import { resumePath } from "@/lib/writer/desk-path";
import type { WriterWork } from "@/lib/writer/types";
import { requireWriter } from "@/server/writer/access";
import { getWriterWorks, isActive } from "@/server/writer/works";

export const metadata = { title: page.seoTitle };

const factsOf = (work: WriterWork) => [
  { name: "Son çalışılan bölüm", value: work.latestChapter ?? page.noChapter },
  { name: "Bölüm", value: work.chapterCount },
  { name: "Durum", value: workStatus[work.status] },
  { name: "Son düzenleme", value: dateTime(work.updatedAt) },
];

export default async function ContinueWritingPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  // Eski sitenin yazı ekranı bağlantıları: /yazmaya-devam?eser=…
  const workId = textParam((await searchParams).eser);
  if (workId) redirect(`/yazmaya-devam/${encodeURIComponent(workId)}`);

  const { id } = await requireWriter("/yazmaya-devam");
  const works = (await getWriterWorks(id)).filter(isActive);

  return (
    <>
      <WriterHero eyebrow={page.eyebrow} title={page.title} text={page.text} />
      {works.length > 0 ? (
        <ul className={styles.resume}>
          {works.map((work) => (
            <li key={work.id}>
              <h2>{work.title}</h2>
              <dl className={styles.facts}>
                {factsOf(work).map(({ name, value }) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <Link className={styles.primary} href={resumePath(work.id)} aria-label={`${work.title}: devam et`}>
                Devam Et
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <section className={styles.panel}>
          <h2>{page.empty.title}</h2>
          <p>{page.empty.text}</p>
          <Link className={styles.primary} href="/yazar/yeni-eser">
            Yeni Eser
          </Link>
        </section>
      )}
    </>
  );
}
