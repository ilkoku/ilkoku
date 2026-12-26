import { AccountForm } from "@/components/account/AccountForm";
import { TextArea } from "@/components/account/Field";
import night from "@/components/account/night.module.css";
import styles from "@/components/publisher/publisher.module.css";
import { ReviewRequest } from "@/components/publisher/ReviewRequest";
import { WriterHero } from "@/components/writer/WriterHero";
import { permissionLabels, permissionsPage as page, publisherPaths, roleLabels } from "@/content/publisher";
import { dateTime } from "@/lib/format";
import { customPermissions } from "@/lib/publisher/permissions";
import type { PermissionRequest } from "@/lib/publisher/types";
import { hasPermission, requireMember } from "@/server/publisher/access";
import { requestPermissionAction } from "@/server/publisher/actions";
import { getPermissionRequests } from "@/server/publisher/permission-requests";

export const metadata = { title: page.seoTitle };

const tones = { pending: "wait", approved: undefined, rejected: "off", cancelled: "off" };

function HistoryItem({ request }: { request: PermissionRequest }) {
  const { permission, status, note, reviewer, reviewNote, reviewedAt, createdAt } = request;
  const texts = page.history;
  return (
    <li className={styles.tile}>
      <span className={styles.badge} data-tone={tones[status]}>
        {texts.status[status]}
      </span>
      <h3>{permissionLabels[permission]}</h3>
      <p className={styles.hint}>{dateTime(createdAt)}</p>
      {note ? <p>{note}</p> : null}
      {reviewNote ? (
        <p>
          {texts.note}: {reviewNote}
        </p>
      ) : null}
      {reviewer && reviewedAt ? <p className={styles.hint}>{texts.by(reviewer, dateTime(reviewedAt))}</p> : null}
    </li>
  );
}

export default async function PermissionsPage() {
  const { member } = await requireMember(publisherPaths.permissions);
  const { own, incoming } = await getPermissionRequests(member);
  const current = customPermissions.filter((key) => hasPermission(member, key));
  const missing = customPermissions.filter((key) => !hasPermission(member, key));
  const texts = page.missing;

  return (
    <div className={styles.access}>
      <WriterHero eyebrow={member.publisher} title={page.title} text={member.role === "owner" ? page.ownerText : page.text(roleLabels[member.role])}>
        <strong className={styles.count}>
          {current.length} {page.count}
        </strong>
      </WriterHero>

      <section className={styles.card}>
        <p className={night.eyebrow}>{page.current.eyebrow}</p>
        <h2>{page.current.title}</h2>
        <ul className={styles.grid}>
          {current.map((key) => (
            <li key={key} className={styles.tile}>
              <span className={styles.badge}>{page.current.badge}</span>
              {permissionLabels[key]}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.card}>
        <p className={night.eyebrow}>{texts.eyebrow}</p>
        <h2>{texts.title}</h2>
        {missing.length > 0 ? (
          <ul className={styles.grid}>
            {missing.map((key) => {
              const isWaiting = own.some(({ permission, status }) => permission === key && status === "pending");
              return (
                <li key={key} className={styles.tile}>
                  <span className={styles.badge} data-tone={isWaiting ? "wait" : "off"}>
                    {isWaiting ? texts.waiting : texts.badge}
                  </span>
                  {permissionLabels[key]}
                  {isWaiting ? (
                    <p className={styles.hint}>{texts.waitingText}</p>
                  ) : (
                    <AccountForm action={requestPermissionAction.bind(null, key)} submit={texts.submit}>
                      <TextArea label={texts.note} name="note" placeholder={texts.placeholder} maxLength={500} />
                    </AccountForm>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p>{texts.empty}</p>
        )}
      </section>

      {incoming ? (
        <section className={styles.card}>
          <p className={night.eyebrow}>{page.incoming.eyebrow}</p>
          <h2>{page.incoming.title}</h2>
          {incoming.length > 0 ? (
            <ul className={styles.list}>
              {incoming.map((request) => (
                <ReviewRequest key={request.id} request={request} />
              ))}
            </ul>
          ) : (
            <p>{page.incoming.empty}</p>
          )}
        </section>
      ) : null}

      <section className={styles.card}>
        <p className={night.eyebrow}>{page.history.eyebrow}</p>
        <h2>{page.history.title}</h2>
        {own.length > 0 ? (
          <ul className={styles.grid}>
            {own.map((request) => (
              <HistoryItem key={request.id} request={request} />
            ))}
          </ul>
        ) : (
          <p>{page.history.empty}</p>
        )}
      </section>

      <section className={styles.limit}>
        <strong>{page.limit.title}</strong>
        <p>{page.limit.text}</p>
      </section>
    </div>
  );
}
