import styles from "@/components/admin/admin.module.css";
import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Metrics, Notice, Panel } from "@/components/admin/Panel";
import { financePaths, orderReviewHref, reconciliationPage as page } from "@/content/admin/finance";
import { price } from "@/lib/commerce/money";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getReconciliation, type ReconciliationCheck } from "@/server/admin/finance";

export const metadata = { title: page.seoTitle };

type Check = Awaited<ReturnType<typeof getReconciliation>>["checks"][ReconciliationCheck];

const columns: Column<Check["orders"][number]>[] = [
  { title: "Sipariş", cell: ({ orderNo }) => <Entry href={orderReviewHref(orderNo)} title={orderNo} /> },
  { title: "Tutar", cell: ({ finalAmount }) => price(finalAmount) },
  { title: "Ödeme", cell: ({ paidAt }) => (paidAt ? shortDateTime(paidAt) : "—") },
];

function CheckPanel({ name, check: { total, orders } }: { name: ReconciliationCheck; check: Check }) {
  const { title, text } = page.checks[name];
  return (
    <Panel title={title} count={total}>
      <p className={styles.text}>{text}</p>
      <DataTable label={title} columns={columns} rows={orders} empty={page.empty} />
      {total > orders.length ? <p className={styles.small}>{page.limit(orders.length, total)}</p> : null}
    </Panel>
  );
}

export default async function ReconciliationPage() {
  await requireAdmin(financePaths.reconciliation);
  const { counts, checks } = await getReconciliation();
  const { metrics, clean, warning } = page;
  // Hakediş bekleyen sipariş tek başına hata olmadığı için uyarı sayılmaz.
  const warnings = checks.noGross.total + checks.noAccess.total;

  return (
    <>
      <PageHeading {...page} />
      <Metrics
        items={(["paid", "gross", "access", "payments", "pendingOrders", "pendingPayments"] as const).map((name) => ({
          label: metrics[name],
          value: counts[name],
        }))}
      />
      {warnings > 0 ? (
        <Notice title={warning.title(warnings)} text={warning.text} tone="wait" />
      ) : (
        <Notice {...clean} tone="good" />
      )}
      <CheckPanel name="noEarning" check={checks.noEarning} />
      <div className={styles.columns}>
        <CheckPanel name="noGross" check={checks.noGross} />
        <CheckPanel name="noAccess" check={checks.noAccess} />
      </div>
    </>
  );
}
