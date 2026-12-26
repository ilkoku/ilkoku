import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Facts, Notice, Panel } from "@/components/admin/Panel";
import { SentTerms, TermsForm } from "@/components/admin/PublishingTerms";
import { RecordList } from "@/components/admin/RecordList";
import { contractPaths, versionText } from "@/content/admin/contracts";
import { publishingPage as page, publishingStatus } from "@/content/admin/legal";
import { adminPaths } from "@/content/admin/navigation";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getPublishingProcess } from "@/server/admin/publishing-contracts";
import { idField } from "@/server/form";
import { authorName } from "@/server/reader/visible";

export const metadata = { title: page.seoTitle };

export default async function PublishingContractPage({ params }: { params: Promise<{ submissionId: string }> }) {
  const { submissionId } = await params;
  await requireAdmin(`${contractPaths.publishing}/${submissionId}`);
  const process = idField.safeParse(submissionId).success ? await getPublishingProcess(submissionId) : null;
  if (!process) notFound();

  const { id, contract, work, author, publisher, origin, coverLetter, publisherNote, events } = process;
  const { label, tone } = publishingStatus[contract?.status ?? "none"];
  const { agreement, facts, history } = page;
  const isClosed = contract?.status === "sent" || contract?.status === "accepted";

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={work.title} text={`${authorName(author)} · ${publisher.companyName}`}>
        <Badge tone={tone}>{label}</Badge>
        <Link href={contractPaths.publishing}>{page.back}</Link>
      </PageHeading>
      <Panel title={agreement.title}>
        <Facts
          items={[
            {
              label: facts.author,
              value: (
                <Link className={styles.link} href={`${adminPaths.users}/${author.publicId}`}>
                  {authorName(author)}
                </Link>
              ),
            },
            { label: facts.publisher, value: publisher.companyName },
            { label: facts.origin, value: page.origin[origin] },
            { label: facts.updatedAt, value: shortDateTime(contract?.updatedAt ?? process.updatedAt) },
          ]}
        />
        <Notice title={origin === "publisher_offer" ? agreement.offer : agreement.application} text={coverLetter} />
        {publisherNote ? <Notice title={agreement.note} text={publisherNote} /> : null}
      </Panel>
      <Panel eyebrow={contract ? versionText(contract.version) : undefined} title={page.terms.title}>
        {isClosed ? <SentTerms id={id} contract={contract} /> : <TermsForm id={id} contract={contract} />}
      </Panel>
      <Panel title={history.title} count={events.length}>
        <RecordList rows={events} empty={history.empty}>
          {({ title, detail, actor, createdAt }) => (
            <>
              <div className={styles.row}>
                <strong>{title}</strong>
                <time dateTime={createdAt.toISOString()}>{shortDateTime(createdAt)}</time>
              </div>
              {detail ? <p>{detail}</p> : null}
              <small>{actor ?? history.system}</small>
            </>
          )}
        </RecordList>
      </Panel>
    </>
  );
}
