import night from "@/components/account/night.module.css";
import { contractStatus, submissionPage } from "@/content/publisher";
import { publishersPage } from "@/content/publishers";
import { decimalInput, longDate, money } from "@/lib/format";
import type { ContractTerms, SubmissionDetail } from "@/lib/publisher/types";

import { Facts } from "./Facts";
import { PlanForm } from "./PlanForm";
import styles from "./publisher.module.css";

function Terms({ terms: { royalty, advance, months, territory, notes } }: { terms: ContractTerms }) {
  const { terms: names, noAdvance } = submissionPage.operation;
  return (
    <>
      <Facts
        facts={[
          { name: names.royalty, value: `%${decimalInput(royalty)}` },
          { name: names.advance, value: advance === null ? noAdvance : money(advance) },
          { name: names.months, value: `${months} ay` },
          { name: names.territory, value: territory },
        ]}
      />
      {notes ? (
        <p className={styles.hint}>
          {names.notes}: {notes}
        </p>
      ) : null}
    </>
  );
}

/** Kabul edilen başvurunun sözleşme durumu ve yayın planı. */
export function Operation({ submission, canPlan }: { submission: SubmissionDetail; canPlan: boolean }) {
  const { id, contract, plan } = submission;
  const { operation, plan: planTexts } = submissionPage;
  const { fields } = planTexts;
  const { plan: stages, task } = publishersPage;

  return (
    <section className={styles.card}>
      <p className={night.eyebrow}>{operation.eyebrow}</p>
      <h2>{operation.title}</h2>
      <p>{operation.text}</p>
      <div className={styles.operation}>
        <div className={styles.box}>
          <header>
            <h3>{operation.contract}</h3>
            <small>{contract ? `${operation.version(contract.version)} · ${contractStatus[contract.status]}` : operation.noContract}</small>
          </header>
          {contract?.terms ? <Terms terms={contract.terms} /> : <p className={styles.hint}>{operation.contractText}</p>}
        </div>
        <div className={styles.box}>
          <header>
            <h3>{planTexts.title}</h3>
            <small>{plan ? planTexts.exists : planTexts.missing}</small>
          </header>
          {canPlan ? <PlanForm submissionId={id} plan={plan} /> : null}
          {plan && !canPlan ? (
            <>
              <Facts
                facts={[
                  { name: fields.status, value: stages[plan.status] },
                  {
                    name: fields.date,
                    value: plan.targetPublicationDate ? longDate(plan.targetPublicationDate.toISOString()) : "—",
                  },
                  { name: fields.isbn, value: plan.isbn ?? "—" },
                  { name: fields.printRun, value: plan.printRun ?? "—" },
                  { name: fields.cover, value: task[plan.coverStatus] },
                  { name: fields.layout, value: task[plan.layoutStatus] },
                ]}
              />
              {plan.notes ? <p className={styles.hint}>{plan.notes}</p> : null}
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
