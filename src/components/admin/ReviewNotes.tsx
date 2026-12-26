import { templateReviews } from "@/content/admin/contract-review";
import { reviewPage } from "@/content/admin/contracts";

import styles from "./contracts.module.css";

/** Şablonun hukukçuya sorulacak konuları ve verilmiş kararları. */
export function ReviewNotes({ code }: { code: string }) {
  const { legal = [], decisions = [] } = templateReviews[code] ?? {};
  const sections = [
    { title: reviewPage.legal, items: legal, empty: reviewPage.noReview },
    { title: reviewPage.decided, items: decisions, empty: reviewPage.noDecision },
  ];
  return (
    <div className={styles.notes}>
      {sections.map(({ title, items, empty }) => (
        <section key={title}>
          <h3>{title}</h3>
          {items.length > 0 ? (
            <ul>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p>{empty}</p>
          )}
        </section>
      ))}
    </div>
  );
}
