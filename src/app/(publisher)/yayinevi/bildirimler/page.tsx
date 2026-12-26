import { BackLink } from "@/components/member/BackLink";
import { NotificationList } from "@/components/member/NotificationList";
import { EmptyState } from "@/components/writer/EmptyState";
import { WriterHero } from "@/components/writer/WriterHero";
import { publisherNotifications as page, publisherPaths } from "@/content/publisher";
import { notificationsPage } from "@/content/reader";
import { getNotifications } from "@/server/notifications/list";
import { requireMember } from "@/server/publisher/access";
import { getPublisherTargets } from "@/server/publisher/targets";

export const metadata = { title: page.seoTitle };

export default async function PublisherNotificationsPage() {
  const { user, member } = await requireMember(publisherPaths.notifications);
  const notifications = await getNotifications(user.id, { getAreaTargets: getPublisherTargets });

  return (
    <>
      <BackLink />
      <WriterHero eyebrow={member.publisher} title={notificationsPage.title} text={page.text} isPlain />
      {notifications.length > 0 ? (
        <NotificationList notifications={notifications} />
      ) : (
        <EmptyState icon="✦" {...notificationsPage.empty} />
      )}
    </>
  );
}
