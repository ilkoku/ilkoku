import styles from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Notice, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import { paymentMethod, providersPage as page, salesPage, salesPaths } from "@/content/admin/commerce";
import { requireAdmin } from "@/server/admin/access";
import { paymentChannels } from "@/server/commerce/checkout";

export const metadata = { title: page.seoTitle };

export default async function PaymentChannelsPage() {
  await requireAdmin(salesPaths.providers);
  const { ready, missing } = salesPage.channels;

  return (
    <>
      <PageHeading {...page} />
      <Panel title={page.list} count={paymentChannels.length}>
        <RecordList rows={paymentChannels.map((channel) => ({ id: channel.method, ...channel }))} empty="">
          {({ method, isReady }) => (
            <>
              <div className={styles.row}>
                <strong>{paymentMethod[method]}</strong>
                <Badge tone={isReady ? "good" : "wait"}>{isReady ? ready : missing}</Badge>
              </div>
              {isReady ? null : <p>{page.missing}</p>}
            </>
          )}
        </RecordList>
      </Panel>
      <Panel title={page.free.title} action={<Badge tone="calm">{page.free.state}</Badge>}>
        <p className={styles.text}>{page.free.text}</p>
      </Panel>
      <Notice {...page.notice} />
    </>
  );
}
