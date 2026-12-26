import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { contractColumns } from "@/components/admin/ContractLists";
import { DataTable } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Metrics, Panel } from "@/components/admin/Panel";
import { SendForm } from "@/components/admin/SendForm";
import { contractPaths, contractsOverview as page } from "@/content/admin/contracts";
import { requireAdmin } from "@/server/admin/access";
import { getContractCounts, getRecentContracts, getSendOptions } from "@/server/admin/contracts";

export const metadata = { title: page.seoTitle };

export default async function ContractsPage() {
  await requireAdmin(contractPaths.contracts);
  const [counts, options, recent] = await Promise.all([getContractCounts(), getSendOptions(), getRecentContracts()]);
  const { metrics, links } = page;

  return (
    <>
      <PageHeading {...page}>
        <Link href={contractPaths.newTemplate}>{links.newTemplate}</Link>
      </PageHeading>
      <Metrics
        items={[
          { label: metrics.templates, value: counts.templates },
          { label: metrics.manual, value: counts.manual },
          { label: metrics.waiting, value: counts.waiting },
          { label: metrics.accepted, value: counts.accepted },
          { label: metrics.rejected, value: counts.rejected },
          { label: metrics.registration, value: counts.registration },
        ]}
      />
      <Panel eyebrow={page.send.eyebrow} title={page.send.title}>
        <p className={styles.text}>{page.send.text}</p>
        <SendForm {...options} />
      </Panel>
      <Panel
        eyebrow={page.recent.eyebrow}
        title={page.recent.title}
        action={<Link href={contractPaths.tracking}>{links.tracking}</Link>}
      >
        <DataTable label={page.recent.title} columns={contractColumns} rows={recent} empty={page.recent.empty} />
      </Panel>
    </>
  );
}
