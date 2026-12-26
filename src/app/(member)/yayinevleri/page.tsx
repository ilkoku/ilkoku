import Link from "next/link";
import { redirect } from "next/navigation";

import { OfferPanel } from "@/components/writer/publishers/OfferPanel";
import { PublisherList } from "@/components/writer/publishers/PublisherList";
import { SubmissionList } from "@/components/writer/publishers/SubmissionList";
import styles from "@/components/writer/publishers/publishers.module.css";
import { StatLine } from "@/components/writer/StatLine";
import { WriterHero } from "@/components/writer/WriterHero";
import { publishersPage as page } from "@/content/publishers";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { requireWriter } from "@/server/writer/access";
import { getOffers, getPublishers, getSubmissions } from "@/server/writer/publishers";

export const metadata = { title: page.seoTitle };

export default async function PublishersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { id } = await requireWriter("/yayinevleri");
  // Eski e-postalardaki bağlantılar süreci adres parametresiyle gösterir.
  const submissionId = textParam((await searchParams).basvuru);
  if (submissionId) redirect(`/yayinevleri#surec-${encodeURIComponent(submissionId)}`);

  const [offers, publishers, submissions] = [await getOffers(id), await getPublishers(), await getSubmissions(id)];
  const active = submissions.filter(({ status }) => status !== "rejected" && status !== "withdrawn");

  return (
    <>
      <WriterHero eyebrow={page.eyebrow} title={page.title} text={page.text} />
      {offers.length > 0 ? <OfferPanel offers={offers} /> : null}
      {/* Not, süreçlerin "aşağıda" olduğunu söyler; onların üstünde kalır. */}
      <section className={styles.notice}>
        <h2>{page.notice.title}</h2>
        <p>{page.notice.text}</p>
        <Link href="/eserlerim">{page.notice.link} →</Link>
      </section>
      <SubmissionList submissions={submissions} />
      <StatLine
        label={page.stats.label}
        stats={[
          { label: page.stats.publishers, value: publishers.length },
          { label: page.stats.active, value: active.length },
        ]}
        isRuled
      />
      <PublisherList publishers={publishers} knownIds={submissions.map(({ publisherId }) => publisherId)} />
    </>
  );
}
