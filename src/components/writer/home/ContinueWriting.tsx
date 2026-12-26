import Link from "next/link";

import night from "@/components/account/night.module.css";
import desk from "@/components/writer/desk.module.css";
import { writerHome as page } from "@/content/writer";
import { ratings } from "@/lib/catalog/query";
import { dateTime } from "@/lib/format";
import { moodOf } from "@/lib/writer/atmosphere/mood-of";
import { resumePath } from "@/lib/writer/desk-path";
import type { WriterWork } from "@/lib/writer/types";
import { getDesk } from "@/server/writer/desk-settings";

import styles from "./home.module.css";
import { WorkWindow } from "./WorkWindow";

/** Yazarın kaldığı yer: son eserinin sahnesi, kâğıtta son satırları. Eseri yoksa boş bir kâğıt. */
export async function ContinueWriting({ writerId, work }: { writerId: string; work: WriterWork | undefined }) {
  const mood = moodOf(work?.genre ?? null);
  const path = work ? resumePath(work.id) : "/yazar/yeni-eser";
  const hasText = Boolean(work?.lastLines);

  return (
    <section className={styles.continue} aria-labelledby="son-eser">
      <WorkWindow mood={mood} desk={await getDesk(writerId)}>
        <Link href={path} className={styles.sheet}>
          <span className="sr-only">{work ? page.resume : page.start}</span>
          <p lang="tr" data-empty={!hasText}>
            {hasText ? work?.lastLines : work ? mood.opening : ""}
            <span aria-hidden="true" />
          </p>
        </Link>
      </WorkWindow>

      <div className={styles.about}>
        <p className={night.eyebrow}>{page.latest}</p>
        {work ? (
          <>
            <h2 id="son-eser">{work.title}</h2>
            <p>{work.latestChapter ?? page.noChapter}</p>
            <dl>
              <div>
                <dt>Tür</dt>
                <dd>{[work.genre, ratings[work.rating].short].filter(Boolean).join(" · ")}</dd>
              </div>
              <div>
                <dt>Son düzenleme</dt>
                <dd>{dateTime(work.updatedAt)}</dd>
              </div>
              <div>
                <dt>İlerleme</dt>
                <dd>{work.words.toLocaleString("tr-TR")} kelime</dd>
              </div>
            </dl>
            <Link className={desk.primary} href={path}>
              Devam Et
            </Link>
          </>
        ) : (
          <>
            <h2 id="son-eser">{page.noWork.title}</h2>
            <p>{page.noWork.text}</p>
            <Link className={desk.primary} href={path}>
              {page.start}
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
