import Link from "next/link";
import { notFound } from "next/navigation";

import night from "@/components/account/night.module.css";
import { DecisionForm } from "@/components/publisher/DecisionForm";
import { Facts } from "@/components/publisher/Facts";
import { FileItem } from "@/components/publisher/FileItem";
import { NoteForm } from "@/components/publisher/NoteForm";
import { Operation } from "@/components/publisher/Operation";
import styles from "@/components/publisher/publisher.module.css";
import { SectionHeading } from "@/components/publisher/SectionHeading";
import { Timeline } from "@/components/publisher/Timeline";
import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { WriterHero } from "@/components/writer/WriterHero";
import { reviewAreas } from "@/content/editor";
import { deskPage, offerPanel, offerPath, publisherPaths, submissionPage as page, submissionStatus } from "@/content/publisher";
import type { SearchParams } from "@/lib/catalog/query";
import { dateTime } from "@/lib/format";
import type { SubmissionDetail } from "@/lib/publisher/types";
import { reviewLabels } from "@/lib/reader/filters";
import { withReturnPath } from "@/lib/return-path";
import { idField } from "@/server/form";
import { hasPermission, requireMember, type Member } from "@/server/publisher/access";
import { withdrawOfferAction } from "@/server/publisher/actions";
import { getSubmission } from "@/server/publisher/submissions";

export const metadata = { title: page.seoTitle };

type SectionProps = { submission: SubmissionDetail; member: Member };

const tones: Partial<Record<SubmissionDetail["status"], string>> = { accepted: "good", rejected: "bad", withdrawn: "bad" };
const areaOf = (category: string) => (category in reviewAreas ? reviewAreas[category as keyof typeof reviewAreas] : category);

function Reports({ reports }: { reports: NonNullable<SubmissionDetail["reports"]> }) {
  const texts = page.reports;
  return (
    <section className={styles.section}>
      <SectionHeading eyebrow={texts.eyebrow} title={texts.title} />
      {reports.length > 0 ? (
        reports.map(({ id, stage, editor, category, title, content }) => (
          <article key={id} className={styles.card}>
            <p className={styles.hint}>
              {stage}. {texts.editor} · {editor} · {areaOf(category)}
            </p>
            <h2>{title}</h2>
            <p>{content}</p>
          </article>
        ))
      ) : (
        <p className={styles.empty}>{texts.empty}</p>
      )}
    </section>
  );
}

function Files({ files, member }: { files: NonNullable<SubmissionDetail["files"]>; member: Member }) {
  const { eyebrow, title, empty } = page.files;
  return (
    <section className={styles.section}>
      <SectionHeading eyebrow={eyebrow} title={title} />
      {files.length > 0 ? (
        <ul className={styles.list}>
          {files.map((file) => (
            <FileItem key={file.id} file={file} canDownload={hasPermission(member, "download_files")} />
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>{empty}</p>
      )}
    </section>
  );
}

/** Kararın kime ait olduğuna ve üyenin yetkisine göre sağdaki işlem kartı. */
function Decision({ submission: { id, origin, status, work }, member }: SectionProps) {
  const { authorDecides, decision, readOnly } = page;
  const isClosed = status === "rejected" || status === "withdrawn";
  if (origin === "publisher_offer") {
    return (
      <section className={styles.card}>
        <p className={night.eyebrow}>{authorDecides.eyebrow}</p>
        <p>{authorDecides.states[status]}</p>
        {hasPermission(member, "decide_submission") && status === "pending" ? (
          <ActionButton
            label={offerPanel.withdraw}
            className={desk.outline}
            question={offerPanel.withdrawQuestion}
            action={withdrawOfferAction.bind(null, id)}
          />
        ) : null}
        {hasPermission(member, "decide_submission") && isClosed && work.isOpen ? (
          <Link className={desk.outline} href={offerPath(work.id)}>
            {authorDecides.again}
          </Link>
        ) : null}
      </section>
    );
  }
  if (!hasPermission(member, "decide_submission")) {
    return hasPermission(member, "add_internal_note") ? null : (
      <section className={styles.card}>
        <p className={night.eyebrow}>{readOnly.eyebrow}</p>
        <p>{readOnly.text}</p>
      </section>
    );
  }
  return (
    <section className={styles.card}>
      <p className={night.eyebrow}>{decision.eyebrow}</p>
      <h2>{decision.title}</h2>
      {status === "pending" || status === "reviewing" ? (
        <DecisionForm submissionId={id} isReviewing={status === "reviewing"} />
      ) : (
        <p>{status === "withdrawn" ? decision.unavailable : decision.final}</p>
      )}
    </section>
  );
}

type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

export default async function SubmissionPage({ params, searchParams }: Props) {
  const { id } = await params;
  const path = `${publisherPaths.submissions}/${id}`;
  const { member } = await requireMember(path, "view_submission");
  const submission = idField.safeParse(id).success ? await getSubmission(member, id) : null;
  if (!submission) notFound();

  const { origin, status, author, work, coverLetter, reports, files, events } = submission;
  const texts = page.work;
  const letter = page.letter[origin];
  const isOffer = origin === "publisher_offer";
  const isOpen = !isOffer || status === "accepted";
  const isSent = status === "pending" && (await searchParams).durum === "gonderildi";

  return (
    <>
      <WriterHero
        eyebrow={member.publisher}
        title={work.title}
        text={isOffer ? page.offerFrom(author.name, status === "accepted" || status === "rejected") : page.sentBy(author.name)}
      >
        <strong className={styles.status} data-tone={tones[status]}>
          {(isOffer ? offerPanel.badges : submissionStatus)[status]}
        </strong>
      </WriterHero>
      {isSent ? (
        <p className={styles.sent} role="status">
          {page.offerSent}
        </p>
      ) : null}
      <nav className={styles.back} aria-label="Başvuru bağlantıları">
        <Link href={publisherPaths.desk}>← {page.back}</Link>
        {work.isOpen ? <Link href={withReturnPath(`/kitap/${work.slug}`, path)}>{page.openWork}</Link> : null}
        {isOpen && hasPermission(member, "view_authorized_passport") ? <Link href={`${path}/pasaport`}>{page.passport}</Link> : null}
      </nav>

      <div className={styles.detail}>
        <div>
          <section className={styles.card}>
            <p className={night.eyebrow}>{texts.eyebrow}</p>
            <h2>{work.title}</h2>
            <p>{work.description ?? texts.noDescription}</p>
            <Facts
              facts={[
                { name: texts.facts.genre, value: work.genre ?? deskPage.pool.noGenre },
                { name: texts.facts.chapters, value: work.chapterCount },
                { name: texts.facts.review, value: reviewLabels[work.review] },
              ]}
            />
          </section>
          <section className={styles.card}>
            <p className={night.eyebrow}>{letter.eyebrow}</p>
            <h2>{letter.title}</h2>
            <p>{coverLetter}</p>
          </section>
          {reports && isOpen ? <Reports reports={reports} /> : null}
          {files && isOpen ? <Files files={files} member={member} /> : null}
          {status === "accepted" ? (
            <Operation submission={submission} canPlan={hasPermission(member, "manage_publication_plan")} />
          ) : null}
          <Timeline events={events} />
        </div>

        <aside>
          <Decision submission={submission} member={member} />
          <section className={styles.card}>
            <p className={night.eyebrow}>{page.facts.eyebrow}</p>
            <Facts
              facts={[
                { name: page.facts.author, value: author.name },
                { name: page.facts.email, value: author.email ?? page.emailLater },
                { name: page.facts.submitted, value: dateTime(submission.submittedAt) },
                { name: page.facts.updated, value: dateTime(submission.updatedAt) },
              ]}
            />
          </section>
          {hasPermission(member, "add_internal_note") && status !== "withdrawn" && isOpen ? (
            <section className={styles.card}>
              <p className={night.eyebrow}>{page.note.eyebrow}</p>
              <h2>{page.note.title}</h2>
              <NoteForm submissionId={id} />
            </section>
          ) : null}
        </aside>
      </div>
    </>
  );
}
