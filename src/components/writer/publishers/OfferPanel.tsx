import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { publishersPage } from "@/content/publishers";
import { shortDate } from "@/lib/format";
import type { Offer } from "@/lib/writer/submissions";
import { answerOfferAction } from "@/server/writer/publisher-actions";

import styles from "./publishers.module.css";

const texts = publishersPage.offers;

export function OfferPanel({ offers }: { offers: Offer[] }) {
  return (
    <section className={styles.offers} aria-labelledby="teklifler">
      <h2 id="teklifler">{texts.title}</h2>
      <p>{texts.text}</p>
      <ul>
        {offers.map(({ id, status, publisher, work, message, submittedAt }) => (
          <li key={id} id={`surec-${id}`}>
            <strong>
              {publisher} · “{work}”
            </strong>
            <time dateTime={submittedAt}>{shortDate(submittedAt)}</time>
            <p>{message}</p>
            {status === "pending" ? (
              <div>
                <ActionButton
                  className={desk.primary}
                  label={texts.accept}
                  question={texts.acceptQuestion}
                  action={answerOfferAction.bind(null, id, "accepted")}
                />
                <ActionButton
                  className={desk.outline}
                  label={texts.reject}
                  question={texts.rejectQuestion}
                  action={answerOfferAction.bind(null, id, "rejected")}
                />
              </div>
            ) : (
              <span className={desk.badge}>{texts.closed[status]}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
