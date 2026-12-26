import styles from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Facts, Panel } from "@/components/admin/Panel";
import { settingsPage as page } from "@/content/admin/audit";
import { adminPaths } from "@/content/admin/navigation";
import { requireAdmin } from "@/server/admin/access";
import { getReadiness } from "@/server/admin/settings";

export const metadata = { title: page.seoTitle };

export default async function SettingsPage() {
  await requireAdmin(adminPaths.settings);
  const readiness = getReadiness();
  const { database, address, mail, reading } = page.checks;
  const checks = [
    { title: database.title, isReady: readiness.database, text: database.ready },
    { title: address.title, isReady: readiness.address, text: readiness.address ? address.ready : address.missing },
    { title: mail.title, isReady: readiness.mail, text: readiness.mail ? mail.ready : mail.missing },
    { title: reading.title, isReady: readiness.reading, text: readiness.reading ? reading.ready : reading.missing },
  ];

  return (
    <>
      <PageHeading {...page} />
      <div className={styles.columns}>
        {checks.map(({ title, isReady, text }) => (
          <Panel
            key={title}
            title={title}
            action={<Badge tone={isReady ? "good" : "wait"}>{isReady ? page.ready : page.missing}</Badge>}
          >
            <p className={styles.text}>{text}</p>
          </Panel>
        ))}
        <Panel title={page.policy.title}>
          <ul className={styles.stack}>
            {page.policy.items.map((item) => (
              <li key={item} className={styles.text}>
                {item}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={page.platform}>
          <Facts
            items={[
              { label: "Uygulama", value: "İlkOku" },
              { label: "Çalışma ortamı", value: process.env.NODE_ENV === "production" ? "Yayın" : "Geliştirme" },
              { label: "Oturumlar", value: "Veritabanında, yalnız özeti saklanır" },
              { label: "E-posta", value: readiness.mail ? "Gerçek gönderim" : "Yerel klasör" },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
