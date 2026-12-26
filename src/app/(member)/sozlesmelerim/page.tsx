import Link from "next/link";

import night from "@/components/account/night.module.css";
import { WriterContracts } from "@/components/contracts/WriterContracts";
import styles from "@/components/contracts/contracts.module.css";
import { contractsPage as page, contractStatus } from "@/content/contracts";
import { deskViews } from "@/content/publisher";
import { dateTime } from "@/lib/format";
import { asSeen } from "@/server/account/role-view";
import { requireUser } from "@/server/account/session";
import { getContracts, isAwaiting } from "@/server/contracts/contracts";
import { getSeenMember, hasPermission } from "@/server/publisher/access";
import { isWriter } from "@/server/writer/access";

export const metadata = { title: page.seoTitle };

export default async function ContractsPage() {
  const user = await asSeen(await requireUser("/sozlesmelerim"));
  const contracts = await getContracts(user.id);
  const member = await getSeenMember(user);
  const pending = contracts.filter(({ status }) => isAwaiting(status));
  const sections = [
    { ...page.pending, contracts: pending },
    { ...page.completed, contracts: contracts.filter(({ status }) => !isAwaiting(status)) },
  ];

  return (
    <>
      <header className={styles.hero}>
        <div>
          <p className={night.eyebrow}>{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p>{page.text}</p>
        </div>
        <span className={styles.count}>{pending.length} bekleyen</span>
      </header>

      {sections.map(({ eyebrow, title, empty, open, contracts: group }) => (
        <section key={title} className={styles.section} aria-label={title}>
          <header>
            <div>
              <p className={night.eyebrow}>{eyebrow}</p>
              <h2>{title}</h2>
            </div>
            <span className={styles.count}>{group.length}</span>
          </header>
          {group.length > 0 ? (
            <div className={styles.list}>
              {group.map(({ id, title: name, status, work, sentAt, changedAt }) => (
                <Link key={id} href={`/sozlesmelerim/${id}`} className={styles.card}>
                  <div>
                    <span className={styles.status} data-status={status}>
                      {contractStatus[status]}
                    </span>
                    <small>{work ?? page.general}</small>
                  </div>
                  <h3>{name}</h3>
                  <p>
                    {isAwaiting(status) ? `Gönderim: ${sentAt ? dateTime(sentAt) : "—"}` : `Son işlem: ${dateTime(changedAt)}`}
                  </p>
                  <strong>{open} →</strong>
                </Link>
              ))}
            </div>
          ) : (
            <p className={styles.empty}>{empty}</p>
          )}
        </section>
      ))}
      {member && !isWriter(user) && hasPermission(member, "view_submission") ? (
        <p className={styles.empty}>
          {page.publisherNote} <Link href={deskViews.accepted}>{page.publisherLink}</Link>
        </p>
      ) : null}
      {isWriter(user) ? <WriterContracts authorId={user.id} /> : null}
    </>
  );
}
