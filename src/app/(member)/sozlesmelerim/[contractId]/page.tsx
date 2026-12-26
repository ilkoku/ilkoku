import Link from "next/link";
import { notFound } from "next/navigation";

import night from "@/components/account/night.module.css";
import { AnswerForm } from "@/components/contracts/AnswerForm";
import styles from "@/components/contracts/contracts.module.css";
import { ContractText } from "@/components/contracts/ContractText";
import { ViewedMarker } from "@/components/contracts/ViewedMarker";
import { contractPage as page, contractStatus } from "@/content/contracts";
import { dateTime } from "@/lib/format";
import { requireUser } from "@/server/account/session";
import { getContract, isAwaiting } from "@/server/contracts/contracts";

export const metadata = { title: page.seoTitle };

export default async function ContractPage({ params }: { params: Promise<{ contractId: string }> }) {
  const { contractId } = await params;
  const { id: userId } = await requireUser(`/sozlesmelerim/${contractId}`);
  const contract = await getContract(userId, contractId);
  if (!contract) notFound();
  const { response } = page;

  return (
    <>
      {contract.status === "sent" ? <ViewedMarker contractId={contract.id} /> : null}
      <div className={styles.bar}>
        <Link href="/sozlesmelerim">← {page.back}</Link>
        <span className={styles.status} data-status={contract.status}>
          {contractStatus[contract.status]}
        </span>
      </div>

      <article className={styles.document}>
        <header>
          <p className={night.eyebrow}>{page.eyebrow}</p>
          <h1>{contract.titleSnapshot}</h1>
          <ul>
            {contract.sentAt ? <li>Gönderim: {dateTime(contract.sentAt)}</li> : null}
            <li>Şablon sürümü: v{contract.templateVersion}</li>
            {contract.work ? <li>Eser: {contract.work}</li> : null}
          </ul>
        </header>
        <ContractText text={contract.bodySnapshot} />
        {contract.adminNote ? (
          <aside>
            <strong>{page.adminNote}</strong>
            <p>{contract.adminNote}</p>
          </aside>
        ) : null}
        {contract.responseNote ? (
          <aside>
            <strong>{page.responseNote}</strong>
            <p>{contract.responseNote}</p>
          </aside>
        ) : null}
      </article>

      {isAwaiting(contract.status) ? (
        <section className={styles.section} aria-label={response.title}>
          <header>
            <div>
              <p className={night.eyebrow}>{response.eyebrow}</p>
              <h2>{response.title}</h2>
              <p>{response.text}</p>
            </div>
          </header>
          <AnswerForm contractId={contract.id} />
        </section>
      ) : (
        <section className={styles.section} role="status">
          <div>
            <h2>Sözleşme durumu: {contractStatus[contract.status]}</h2>
            <p>{page.closed}</p>
          </div>
        </section>
      )}
    </>
  );
}
