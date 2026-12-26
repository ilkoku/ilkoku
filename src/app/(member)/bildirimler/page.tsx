import { BackLink } from "@/components/member/BackLink";
import { NotificationList } from "@/components/member/NotificationList";
import { ListHero } from "@/components/reader/ListHero";
import styles from "@/components/reader/reader-lists.module.css";
import { roleNames } from "@/content/account";
import { notificationsPage as page } from "@/content/reader";
import { requireUser } from "@/server/account/session";
import { getNotifications } from "@/server/notifications/list";
import { isWriter } from "@/server/writer/access";

export const metadata = { title: page.seoTitle };

export default async function NotificationsPage() {
  const user = await requireUser("/bildirimler");
  const notifications = await getNotifications(user.id);

  return (
    <>
      <BackLink />
      <ListHero eyebrow={`${roleNames[user.role]} alanı`} title={page.title} text={page.text} />
      {notifications.length > 0 ? (
        <NotificationList notifications={notifications} isUnreadFirst={isWriter(user)} />
      ) : (
        <section className={styles.empty}>
          <h2>{page.empty.title}</h2>
          <p>{page.empty.text}</p>
        </section>
      )}
    </>
  );
}
