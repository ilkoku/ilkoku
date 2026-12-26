import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import contractStyles from "@/components/admin/contracts.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Facts, Panel } from "@/components/admin/Panel";
import { PrintButton } from "@/components/admin/PrintButton";
import { ReviewNotes } from "@/components/admin/ReviewNotes";
import { ContractText } from "@/components/contracts/ContractText";
import { contractPaths, legalPage as page, reviewPage, targetRole, templateStatus } from "@/content/admin/contracts";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getWorkingTemplates } from "@/server/admin/contract-templates";

export const metadata = { title: page.seoTitle };

/** Hukukçuya verilecek sayfa; yazdırılınca menüler kalkar, her belge yeni sayfada başlar. */
export default async function LegalPackPage() {
  await requireAdmin(contractPaths.legal);
  const templates = await getWorkingTemplates();

  return (
    <>
      <PageHeading {...page}>
        <PrintButton label={page.print} />
      </PageHeading>
      <Panel title={page.index} count={templates.length}>
        {templates.length > 0 ? (
          <ol className={contractStyles.index}>
            {templates.map(({ id, title }) => (
              <li key={id}>
                <a href={`#belge-${id}`}>{title}</a>
              </li>
            ))}
          </ol>
        ) : (
          <p className={styles.empty}>{reviewPage.list.empty}</p>
        )}
      </Panel>
      {templates.map((template) => (
        <article key={template.id} className={contractStyles.sheet}>
          <Panel
            id={`belge-${template.id}`}
            eyebrow={template.code}
            title={template.title}
            action={<Link href={`${contractPaths.templates}/${template.id}`}>{page.open}</Link>}
          >
            <Facts
              items={[
                { label: "Sürüm", value: template.version },
                { label: "Hedef rol", value: targetRole[template.targetRole] },
                { label: "Durum", value: templateStatus[template.lifecycleStatus].label },
                { label: "Son güncelleme", value: shortDateTime(template.updatedAt) },
              ]}
            />
            <ReviewNotes code={template.code} />
            <div className={contractStyles.document}>
              <ContractText text={template.body} />
            </div>
          </Panel>
        </article>
      ))}
    </>
  );
}
