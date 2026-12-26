import Link from "next/link";

import night from "@/components/account/night.module.css";
import desk from "@/components/writer/desk.module.css";
import { contractStatus, deskPage, publisherPaths, submissionStatus } from "@/content/publisher";
import { publishersPage } from "@/content/publishers";
import { shortDate } from "@/lib/format";
import type { DeskSubmission } from "@/lib/publisher/types";
import { reviewLabels } from "@/lib/reader/filters";

import { Facts } from "./Facts";
import styles from "./publisher.module.css";

export function SubmissionCard({ submission }: { submission: DeskSubmission }) {
  const { id, title, author, genre, status, review, saleLabel, contract, plan, coverLetter } = submission;
  const { facts, none, preparing, noGenre, open } = deskPage.pool;

  return (
    <li className={styles.submission}>
      <div>
        <p className={night.eyebrow}>{author}</p>
        <h3>{title}</h3>
        <p className={styles.hint}>{genre ?? noGenre}</p>
      </div>
      <Facts
        facts={[
          { name: facts.status, value: submissionStatus[status] },
          { name: facts.review, value: reviewLabels[review] },
          { name: facts.sale, value: saleLabel },
          { name: facts.contract, value: contract ? contractStatus[contract] : status === "accepted" ? preparing : none },
          { name: facts.plan, value: plan ? publishersPage.plan[plan] : none },
          { name: facts.submitted, value: shortDate(submission.submittedAt) },
          { name: facts.updated, value: shortDate(submission.updatedAt) },
        ]}
      />
      <p>{coverLetter}</p>
      <Link className={desk.outline} href={`${publisherPaths.submissions}/${id}`} aria-label={`${title}: ${open}`}>
        {open}
      </Link>
    </li>
  );
}
