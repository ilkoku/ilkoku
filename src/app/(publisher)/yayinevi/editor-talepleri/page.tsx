import Link from "next/link";

import { Facts } from "@/components/publisher/Facts";
import styles from "@/components/publisher/publisher.module.css";
import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { EmptyState } from "@/components/writer/EmptyState";
import { WriterHero } from "@/components/writer/WriterHero";
import { publisherPaths, requestsPage as page } from "@/content/publisher";
import { dateTime } from "@/lib/format";
import { withReturnPath } from "@/lib/return-path";
import { hasPermission, requireMember } from "@/server/publisher/access";
import { cancelRequestAction } from "@/server/publisher/actions";
import { getRequests } from "@/server/publisher/editor-requests";

export const metadata = { title: page.seoTitle };

type RequestCardProps = { request: Awaited<ReturnType<typeof getRequests>>[number]; canCancel: boolean };

const tones = { waiting: "wait", in_progress: "violet", completed: undefined, cancelled: "off" };

function RequestCard({ request, canCancel }: RequestCardProps) {
  const { id, status, work, requester, editor, note, createdAt, review } = request;
  const { facts } = page;

  return (
    <li className={styles.shared}>
      <header>
        <div>
          <h3>{work.title}</h3>
          <p className={styles.hint}>{work.author}</p>
        </div>
        <span className={styles.badge} data-tone={tones[status]}>
          {page.status[status]}
        </span>
      </header>
      <Facts
        facts={[
          { name: facts.by, value: requester },
          { name: facts.created, value: dateTime(createdAt) },
          { name: facts.editor, value: editor ?? "—" },
        ]}
      />
      <div>
        <p className={styles.hint}>{facts.note}</p>
        <p>{note}</p>
      </div>
      {review ? (
        <article className={styles.box}>
          <header>
            <h3>{review.title}</h3>
            <small>{review.category}</small>
          </header>
          <p>{review.content}</p>
        </article>
      ) : null}
      <footer>
        <Link className={desk.outline} href={withReturnPath(`/kitap/${work.slug}`, publisherPaths.requests)}>
          {page.openWork}
        </Link>
        {canCancel && status === "waiting" ? (
          <ActionButton
            label={page.cancel}
            className={desk.quiet}
            question={page.cancelQuestion}
            action={cancelRequestAction.bind(null, id)}
          />
        ) : null}
      </footer>
    </li>
  );
}

export default async function EditorRequestsPage() {
  const { member } = await requireMember(publisherPaths.requests, "request_editor_review", "view_editor_requests");
  const canView = hasPermission(member, "view_editor_requests");
  const requests = canView ? await getRequests(member) : [];

  return (
    <>
      <WriterHero eyebrow={member.publisher} title={page.title} text={page.text} />
      {requests.length > 0 ? (
        <ul className={styles.list}>
          {requests.map((request) => (
            <RequestCard key={request.id} request={request} canCancel={hasPermission(member, "request_editor_review")} />
          ))}
        </ul>
      ) : canView ? (
        <EmptyState icon="✦" {...page.empty} />
      ) : (
        <p className={styles.empty}>{page.restricted}</p>
      )}
    </>
  );
}
