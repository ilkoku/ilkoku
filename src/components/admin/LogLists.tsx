import { accessSignals, auditEntities, logPage, securityPage } from "@/content/admin/audit";
import { accessRisk, deviceClass } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { shortDateTime } from "@/lib/format";
import { readJsonList } from "@/lib/json-list";
import type { getAccessRecords, getLogs } from "@/server/admin/logs";
import { authorName } from "@/server/reader/visible";

import styles from "./admin.module.css";
import { Person, type Column } from "./DataTable";
import { Badge } from "./Panel";

type LogRow = Awaited<ReturnType<typeof getLogs>>["rows"][number];
type AccessRow = Awaited<ReturnType<typeof getAccessRecords>>["rows"][number];

const entityName = (type: string | null) => (type ? (auditEntities[type.toLowerCase()] ?? type) : "—");

export const logColumns: Column<LogRow>[] = [
  {
    title: "İşlemi yapan",
    cell: ({ actor }) =>
      actor ? (
        <Person
          href={`${adminPaths.users}/${actor.publicId}`}
          name={authorName(actor)}
          email={actor.email}
          note={actor.publicId}
        />
      ) : (
        <Person name={logPage.system.name} note={logPage.system.note} />
      ),
  },
  { title: "İşlem", cell: ({ label }) => label },
  {
    title: "Etkilenen kayıt",
    cell: ({ entityType, entityId }) => <Person name={entityName(entityType)} note={entityId ?? undefined} />,
  },
  {
    title: "Özet",
    cell: ({ details }) =>
      details.length > 0 ? (
        <details className={styles.details}>
          <summary>{logPage.details(details.length)}</summary>
          <dl className={styles.counts}>
            {details.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : (
        logPage.noDetails
      ),
  },
  {
    title: "Bağlantı",
    cell: ({ address, hasClient }) => (
      <div className={styles.stack}>
        <span>IP: {address ?? logPage.noAddress}</span>
        <span className={styles.small}>{hasClient ? "Cihaz bilgisi kayıtlı" : "Cihaz bilgisi yok"}</span>
      </div>
    ),
  },
  {
    title: "Tarih",
    cell: ({ createdAt }) => <time dateTime={createdAt.toISOString()}>{shortDateTime(createdAt)}</time>,
  },
];

function Signals({ flags }: { flags: string | null }) {
  const signals = readJsonList(flags);
  if (signals.length === 0) return securityPage.calm;
  return (
    <ul className={styles.stack}>
      {signals.map((signal) => (
        <li key={signal}>{accessSignals[signal] ?? securityPage.unknownSignal}</li>
      ))}
    </ul>
  );
}

export const accessColumns: Column<AccessRow>[] = [
  {
    title: "Durum",
    cell: ({ riskLevel, riskScore }) => (
      <div className={styles.stack}>
        <Badge tone={accessRisk[riskLevel].tone}>{accessRisk[riskLevel].label}</Badge>
        <span className={styles.small}>Risk puanı: {riskScore}/100</span>
      </div>
    ),
  },
  {
    title: "Okur",
    cell: ({ user }) => (
      <Person
        href={`${adminPaths.users}/${user.publicId}`}
        name={authorName(user)}
        email={user.email}
        note={user.publicId}
      />
    ),
  },
  {
    title: "Eser ve bölüm",
    cell: ({ work, chapter }) => (
      <Person
        href={`${adminPaths.works}/${work.id}`}
        name={work.title}
        email={`Bölüm ${chapter.position}: ${chapter.title}`}
        note={work.publicId}
      />
    ),
  },
  {
    title: "Cihaz",
    cell: ({ deviceClass: device, session }) => (
      <div className={styles.stack}>
        <strong>{deviceClass[device]}</strong>
        <span className={styles.small}>{securityPage.session[session]}</span>
      </div>
    ),
  },
  {
    title: "Yoğunluk",
    cell: ({ viewCount }) => (
      <div className={styles.stack}>
        <strong>{viewCount} açılış</strong>
        <span className={styles.small}>{securityPage.window}</span>
      </div>
    ),
  },
  { title: "Güvenlik işareti", cell: ({ riskFlags }) => <Signals flags={riskFlags} /> },
  {
    title: "Son erişim",
    cell: ({ lastSeenAt, openedAt }) => (
      <div className={styles.stack}>
        <time dateTime={lastSeenAt.toISOString()}>{shortDateTime(lastSeenAt)}</time>
        <span className={styles.small}>İlk: {shortDateTime(openedAt)}</span>
      </div>
    ),
  },
];
