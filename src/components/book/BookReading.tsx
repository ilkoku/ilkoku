import Link from "next/link";

import { ReadingAction } from "@/components/reader/ReadingAction";
import site from "@/components/ui/site.module.css";
import { withReturnPath } from "@/lib/return-path";
import { getSession } from "@/server/account/session";
import { isReader } from "@/server/reader/access";
import { findMemberWork } from "@/server/reader/works";

import styles from "./book.module.css";

const labels = { start: "Okumaya Başla", resume: "Kaldığın Yerden Devam Et", again: "Yeniden Oku" };

type BookReadingProps = { slug: string; returnPath: string; isForSale: boolean };

/** Kitabın okuma düğmesi: üyeyi kaldığı yere götürür, ziyaretçiye üyelik gerektiğini söyler. */
export async function BookReading({ slug, returnPath, isForSale }: BookReadingProps) {
  const className = isForSale ? site.secondary : site.primary;
  const session = await getSession();
  const work = session && isReader(session.user) ? await findMemberWork(session.userId, slug) : null;

  // Tamamı kilitli eserde yapılacak tek iş, yanındaki düğmeyle edinmektir.
  if (work && !work.readingPath && isForSale) return null;
  if (work?.readingPath) return <ReadingAction work={work} returnPath={returnPath} className={className} labels={labels} />;

  return (
    <>
      <Link className={className} href={withReturnPath(`/oku/${slug}/kapak`, returnPath)} prefetch={false}>
        {labels.start}
      </Link>
      {session ? null : <p className={styles.membership}>Okumak için ücretsiz üye olman yeterli.</p>}
    </>
  );
}
