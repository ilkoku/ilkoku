import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { publishersPage as page } from "@/content/publishers";
import { money, shortDate } from "@/lib/format";
import type { Submission } from "@/lib/writer/submissions";
import { withdrawSubmissionAction } from "@/server/writer/publisher-actions";

import { ContractAnswer } from "./ContractAnswer";
import styles from "./publishers.module.css";

/** Değeri olmayan satır yazılmaz. */
function Facts({ items }: { items: Record<string, string | null> }) {
  return (
    <dl className={styles.facts}>
      {Object.entries(items).map(([label, value]) =>
        value ? (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}

export function SubmissionCard({ submission }: { submission: Submission }) {
  const { id, publisher, work, status, coverLetter, note, submittedAt, updatedAt, contract, plan } = submission;
  const texts = page.submissions;

  return (
    <article id={`surec-${id}`} className={styles.submission} data-status={status}>
      <header>
        <div>
          <p>{publisher}</p>
          <h3>{work}</h3>
        </div>
        <Facts
          items={{
            Durum: page.status[status],
            Gönderim: shortDate(submittedAt),
            "Son güncelleme": shortDate(updatedAt),
          }}
        />
        {status === "pending" || status === "reviewing" ? (
          <ActionButton
            className={desk.outline}
            label={texts.withdraw}
            question={texts.withdrawQuestion}
            action={() => withdrawSubmissionAction(id)}
          />
        ) : null}
      </header>
      <p>{coverLetter}</p>
      {note ? <blockquote>{note}</blockquote> : null}

      {status === "accepted" && !contract ? <p role="note">{texts.awaitingContract}</p> : null}

      {contract ? (
        <section>
          <h4>Sözleşme · Sürüm {contract.version}</h4>
          <Facts
            items={{
              Durum: page.contract[contract.status],
              Telif: `%${contract.royalty.replace(".", ",")}`,
              Avans: contract.advance === null ? null : money(contract.advance),
              "Hak süresi": `${contract.months} ay`,
              "Hak alanı": contract.territory,
              Gönderim: contract.sentAt && shortDate(contract.sentAt),
            }}
          />
          {contract.notes ? <p>{contract.notes}</p> : null}
          {contract.status === "sent" ? <ContractAnswer submissionId={id} version={contract.version} /> : null}
        </section>
      ) : null}

      {plan ? (
        <section>
          <h4>Yayın planı</h4>
          <Facts
            items={{
              Aşama: page.plan[plan.status],
              "Hedef yayın": plan.targetDate && shortDate(plan.targetDate),
              ISBN: plan.isbn,
              "Baskı adedi": plan.printRun ? plan.printRun.toLocaleString("tr-TR") : null,
              Kapak: page.task[plan.cover],
              Mizanpaj: page.task[plan.layout],
            }}
          />
        </section>
      ) : null}
    </article>
  );
}
