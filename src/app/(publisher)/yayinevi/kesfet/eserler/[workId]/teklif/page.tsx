import Link from "next/link";
import { notFound } from "next/navigation";

import { OfferPanel } from "@/components/publisher/OfferPanel";
import styles from "@/components/publisher/publisher.module.css";
import { WriterHero } from "@/components/writer/WriterHero";
import { offerPanel, offerPath, publisherPaths } from "@/content/publisher";
import { withReturnPath } from "@/lib/return-path";
import { db } from "@/server/db";
import { idField } from "@/server/form";
import { requireMember } from "@/server/publisher/access";
import { getLatestOffer } from "@/server/publisher/offers";
import { authorName, visibleWork } from "@/server/reader/visible";

const { page } = offerPanel;

export const metadata = { title: page.seoTitle };

export default async function OfferPage({ params }: { params: Promise<{ workId: string }> }) {
  const { workId } = await params;
  const { member, age } = await requireMember(offerPath(workId), "decide_submission");
  if (!idField.safeParse(workId).success) notFound();
  const work = await db().work.findFirst({
    where: { AND: [visibleWork(age.canReadAdult), { id: workId }] },
    select: { slug: true, title: true, genre: true, author: { select: { displayName: true, fullName: true } } },
  });
  if (!work) notFound();

  return (
    <>
      <WriterHero eyebrow={page.title} title={work.title} text={[authorName(work.author), work.genre].filter(Boolean).join(" · ")} />
      <nav className={styles.back} aria-label="Eser bağlantıları">
        <Link href={publisherPaths.works}>← {page.back}</Link>
        <Link href={withReturnPath(`/kitap/${work.slug}`, offerPath(workId))}>{page.open}</Link>
      </nav>
      <OfferPanel workId={workId} title={work.title} offer={await getLatestOffer(member, workId)} />
    </>
  );
}
