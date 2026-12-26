import Link from "next/link";

import { WorkTable } from "@/components/member/WorkTable";
import { interestLabels, offerPath, publisherPaths, workColumns, workLinks } from "@/content/publisher";
import { shortDate } from "@/lib/format";
import { kindsOf } from "@/lib/publisher/interests";
import type { PublisherWork } from "@/lib/publisher/types";
import { reviewLabels } from "@/lib/reader/filters";
import { withReturnPath } from "@/lib/return-path";
import { hasPermission, type Member } from "@/server/publisher/access";
import { getShareOptions } from "@/server/publisher/sharing";

import { InterestButton } from "./InterestButton";
import styles from "./publisher.module.css";
import { RequestDialog } from "./RequestDialog";
import { ShareDialog } from "./ShareDialog";

type PublisherWorksProps = { member: Member; works: PublisherWork[]; returnPath: string };

/** Yayınevinin keşif ve koleksiyon listelerindeki eserler; düğmeler üyenin yetkilerine göre görünür. */
export async function PublisherWorks({ member, works, returnPath }: PublisherWorksProps) {
  const kinds = kindsOf("work").filter((kind) => hasPermission(member, interestLabels[kind].permission));
  const share = await getShareOptions(member);

  return (
    <WorkTable
      works={works}
      columns={workColumns}
      actions="full"
      stateOf={({ review, isFinished, savedAt }) => ({
        label: reviewLabels[review],
        text: savedAt ? `${workLinks.saved}: ${shortDate(savedAt)}` : isFinished ? workLinks.finished : workLinks.ongoing,
      })}
      actionsOf={(work) => (
        <>
          {work.process ? (
            hasPermission(member, "view_submission") ? (
              <Link href={`${publisherPaths.submissions}/${work.process.id}`} aria-label={`${work.title}: ${workLinks.offerStates[work.process.status]}`}>
                {workLinks.offerStates[work.process.status]}
              </Link>
            ) : null
          ) : hasPermission(member, "decide_submission") ? (
            <Link className={styles.offer} href={offerPath(work.id)} aria-label={`${work.title}: ${workLinks.offer}`}>
              {workLinks.offer}
            </Link>
          ) : null}
          <Link href={withReturnPath(`/kitap/${work.slug}`, returnPath)} aria-label={`${work.title}: ${workLinks.open}`}>
            {workLinks.open}
          </Link>
          {hasPermission(member, "view_authorized_passport") ? (
            <Link href={`${publisherPaths.works}/${work.id}/pasaport`} aria-label={`${work.title}: ${workLinks.passport}`}>
              {workLinks.passport}
            </Link>
          ) : null}
          {kinds.map((kind) => (
            <InterestButton
              key={kind}
              kind={kind}
              targetId={work.id}
              name={work.title}
              isActive={work.interests.includes(kind)}
            />
          ))}
          {share ? (
            <ShareDialog kind="work" id={work.id} name={work.title} isAdult={work.rating === "adult_18"} {...share} />
          ) : null}
          {hasPermission(member, "request_editor_review") ? <RequestDialog {...work} /> : null}
        </>
      )}
    />
  );
}
