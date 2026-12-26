import styles from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import { NotificationList } from "@/components/member/NotificationList";
import { contractNotificationsPage as page, contractPaths } from "@/content/admin/contracts";
import { requireAdmin } from "@/server/admin/access";
import { getNotifications } from "@/server/notifications/list";

export const metadata = { title: page.seoTitle };

export default async function ContractNotificationsPage() {
  const { id } = await requireAdmin(contractPaths.notifications);
  const notifications = await getNotifications(id, { relatedType: "user_contract" });

  return (
    <>
      <PageHeading {...page} />
      <Panel title={page.list.title} count={notifications.length}>
        {notifications.length > 0 ? (
          <NotificationList notifications={notifications} relatedType="user_contract" />
        ) : (
          <p className={styles.empty}>{page.list.empty}</p>
        )}
      </Panel>
    </>
  );
}
