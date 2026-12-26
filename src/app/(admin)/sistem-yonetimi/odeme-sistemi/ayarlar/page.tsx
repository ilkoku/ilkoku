import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Facts, Metrics, Notice, Panel } from "@/components/admin/Panel";
import { salesPage, salesPaths, salesSettingsPage as page } from "@/content/admin/commerce";
import { contractPaths, templateStatus } from "@/content/admin/contracts";
import { financePaths } from "@/content/admin/finance";
import { requireAdmin } from "@/server/admin/access";
import { getSalesReadiness } from "@/server/admin/sales";
import type { TemplateStatus } from "@/lib/contracts/templates";

export const metadata = { title: page.seoTitle };

type Template = { id: string; title: string; version: number; lifecycleStatus: string; active: boolean };

const TemplatePanel = ({ title, template, note }: { title: string; template: Template | null; note?: string }) => (
  <Panel
    title={title}
    action={template ? <Link href={`${contractPaths.templates}/${template.id}`}>{page.open}</Link> : null}
  >
    {template ? (
      <Facts
        items={[
          { label: "Başlık", value: template.title },
          { label: "Sürüm", value: template.version },
          { label: "Aşama", value: templateStatus[template.lifecycleStatus as TemplateStatus].label },
          { label: "Yürürlükte", value: template.active ? "Evet" : "Hayır" },
        ]}
      />
    ) : (
      <p className={styles.empty}>{page.noTemplate}</p>
    )}
    {note ? <Notice text={note} tone="wait" /> : null}
  </Panel>
);

const readyText = (isReady: boolean) => (isReady ? "Hazır" : "Hazır değil");

export default async function SalesSettingsPage() {
  await requireAdmin(salesPaths.settings);
  const { zero, terms, hasTerms, agreement, isOpen, hasChannel, isPaidReady } = await getSalesReadiness();
  const { zero: zeroTexts, state } = page;

  return (
    <>
      <PageHeading {...page}>
        <Link href={salesPaths.sellers}>{page.links.sellers}</Link>
        <Link href={financePaths.reconciliation}>{page.links.reconciliation}</Link>
      </PageHeading>
      <Panel
        title={zeroTexts.title}
        action={<Badge tone={zero.isReady ? "good" : "wait"}>{zero.isReady ? zeroTexts.ready : zeroTexts.missing}</Badge>}
      >
        <p className={styles.text}>{zeroTexts.text}</p>
        <Metrics
          items={[
            { label: zeroTexts.works, value: zero.works, text: zeroTexts.worksNote },
            { label: zeroTexts.sellers, value: zero.sold, text: zeroTexts.sellersNote },
            { label: zeroTexts.terms, value: readyText(hasTerms) },
          ]}
        />
      </Panel>
      <Panel title={state.title}>
        <Metrics
          items={[
            {
              label: state.checkout,
              value: isOpen ? "Açık" : "Kapalı",
              text: state.checkoutNote,
            },
            {
              label: state.channel,
              value: hasChannel ? salesPage.channels.ready : salesPage.channels.missing,
              text: state.channelNote,
            },
            { label: state.currency, value: "TL" },
            { label: state.paid, value: readyText(isPaidReady), text: state.paidNote },
          ]}
        />
      </Panel>
      <div className={styles.columns}>
        <TemplatePanel title={page.agreement} template={agreement} />
        <TemplatePanel title={page.terms} template={terms} note={terms?.isPlaceholder ? page.placeholder : undefined} />
      </div>
      <Notice {...page.notice} />
    </>
  );
}
