import { BackLink } from "@/components/member/BackLink";
import { NotificationList } from "@/components/member/NotificationList";
import { EmptyState } from "@/components/writer/EmptyState";
import { WriterHero } from "@/components/writer/WriterHero";
import { editorEyebrow, editorNotifications as page } from "@/content/editor";
import { notificationsPage } from "@/content/reader";
import { requireEditor } from "@/server/editor/access";
import { getEditorTargets } from "@/server/editor/targets";
import { getNotifications } from "@/server/notifications/list";

export const metadata = { title: page.seoTitle };

export default async function EditorNotificationsPage() {
  const { user } = await requireEditor("/editor/bildirimler");
  const notifications = await getNotifications(user.id, { getAreaTargets: getEditorTargets });

  return (
    <>
      <BackLink />
      <WriterHero eyebrow={editorEyebrow} title={notificationsPage.title} text={page.text} isPlain />
      {notifications.length > 0 ? (
        <NotificationList notifications={notifications} />
      ) : (
        <EmptyState icon="✦" {...notificationsPage.empty} />
      )}
    </>
  );
}
