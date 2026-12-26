import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Metrics, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import { financePage as page, financePaths } from "@/content/admin/finance";
import { price } from "@/lib/commerce/money";
import { requireAdmin } from "@/server/admin/access";
import { getFinanceOverview } from "@/server/admin/finance";

export const metadata = { title: page.seoTitle };

export default async function FinanceOverviewPage() {
  await requireAdmin(financePaths.overview);
  const { balance, entries, payouts, ...amounts } = await getFinanceOverview();
  const { totals, balances } = page;

  return (
    <>
      <PageHeading {...page} />
      <Panel title={totals.title}>
        <Metrics
          items={(["gross", "earnings", "commission", "campaigns"] as const).map((name) => ({
            ...totals[name],
            value: price(amounts[name]),
          }))}
        />
      </Panel>
      <Panel title={balances.title} action={<Link href={financePaths.balances}>{balances.link}</Link>}>
        <Metrics
          items={(["pending", "available", "processing", "paid"] as const).map((name) => ({
            label: balances[name],
            value: price(balance[name]),
          }))}
        />
        <p className={styles.text}>{page.records(entries, payouts)}</p>
      </Panel>
      <Panel title="Araçlar">
        <RecordList rows={page.tools} empty="">
          {({ title, text, href }) => (
            <>
              <strong>{title}</strong>
              <p>{text}</p>
              <Link className={styles.link} href={href}>
                {page.open} →
              </Link>
            </>
          )}
        </RecordList>
      </Panel>
    </>
  );
}
