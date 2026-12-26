import Link from "next/link";

import { deskPage, offerPanel, publisherPaths } from "@/content/publisher";
import { shortDate } from "@/lib/format";
import type { SentOffer } from "@/server/publisher/offers";

import styles from "./publisher.module.css";

export function OfferList({ offers }: { offers: SentOffer[] }) {
  const { empty, open } = deskPage.offers;
  if (offers.length === 0) return <p className={styles.empty}>{empty}</p>;

  return (
    <ul className={styles.activity}>
      {offers.map(({ id, work, author, status, submittedAt }) => (
        <li key={id}>
          <strong>
            <Link href={`${publisherPaths.submissions}/${id}`} aria-label={`${work}: ${open}`}>
              {work}
            </Link>
          </strong>
          <time dateTime={submittedAt}>{shortDate(submittedAt)}</time>
          <span>
            {author} · {offerPanel.states[status]}
          </span>
        </li>
      ))}
    </ul>
  );
}
