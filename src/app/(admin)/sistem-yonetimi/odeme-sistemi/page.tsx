import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Metrics, Notice, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import { paymentMethod, salesPage as page, salesPaths } from "@/content/admin/commerce";
import { requireAdmin } from "@/server/admin/access";
import { getSalesOverview } from "@/server/admin/sales";

export const metadata = { title: page.seoTitle };

export default async function SalesOverviewPage() {
  await requireAdmin(salesPaths.overview);
  const { isOpen, channels, ...counts } = await getSalesOverview();
  const { metrics, checkout, channels: channelTexts, readiness } = page;
  const hasChannel = channels.some(({ isReady }) => isReady);

  return (
    <>
      <PageHeading {...page}>
        <Badge tone={isOpen ? "good" : "wait"}>{isOpen ? checkout.open : checkout.closed}</Badge>
      </PageHeading>
      <Metrics
        items={[
          { label: metrics.orders, value: counts.orders },
          { label: metrics.payments, value: counts.payments },
          { label: metrics.refunds, value: counts.refunds },
          { label: metrics.entitlements, value: counts.entitlements },
          { label: metrics.coupons, value: counts.coupons },
        ]}
      />
      <Notice text={page.model} />
      <div className={styles.columns}>
        <Panel
          eyebrow={channelTexts.eyebrow}
          title={channelTexts.title}
          action={<Link href={salesPaths.providers}>{channelTexts.link}</Link>}
        >
          <RecordList rows={channels.map((channel) => ({ id: channel.method, ...channel }))} empty="">
            {({ method, isReady }) => (
              <div className={styles.row}>
                <strong>{paymentMethod[method]}</strong>
                <Badge tone={isReady ? "good" : "plain"}>{isReady ? channelTexts.ready : channelTexts.missing}</Badge>
              </div>
            )}
          </RecordList>
          <p className={styles.text}>{channelTexts.free}</p>
        </Panel>
        <Panel
          eyebrow={readiness.eyebrow}
          title={readiness.title}
          action={<Link href={salesPaths.settings}>{readiness.link}</Link>}
        >
          <p className={styles.text}>{readiness.text}</p>
          {isOpen && hasChannel ? null : <Notice text={isOpen ? readiness.noChannel : readiness.closed} tone="wait" />}
          <p className={styles.text}>{readiness.coupon}</p>
        </Panel>
      </div>
    </>
  );
}
