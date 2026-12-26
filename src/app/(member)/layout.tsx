import type { Metadata } from "next";
import type { ReactNode } from "react";

import { MemberFrame } from "@/components/member/MemberFrame";
import { RoleViewBanner } from "@/components/member/RoleViewBanner";
import { ColorsProvider } from "@/components/writer/colors/ColorsProvider";
import { roleNames } from "@/content/account";
import { adminHome } from "@/content/admin/navigation";
import { contentHome } from "@/content/cms/navigation";
import { publisherLink } from "@/content/publisher";
import { editorAccount, editorNavigation } from "@/content/editor";
import { memberFrame, memberNavigation, readerNavigation } from "@/content/reader";
import { writerAccount, writerNavigation } from "@/content/writer";
import type { User } from "@/generated/prisma/client";
import { isUnread } from "@/lib/writer/feedback";
import { asSeen } from "@/server/account/role-view";
import { getSession } from "@/server/account/session";
import { isAdmin } from "@/server/admin/access";
import { getContentRights } from "@/server/content/access";
import { isEditor } from "@/server/editor/access";
import { getEditorCounts } from "@/server/editor/pool";
import { countUnread } from "@/server/notifications/list";
import { getSeenMember } from "@/server/publisher/access";
import { getPublisherFrame } from "@/server/publisher/navigation";
import { isReader } from "@/server/reader/access";
import { workspaceOf } from "@/server/account/workspace";
import { isWriter } from "@/server/writer/access";
import { getFeedback } from "@/server/writer/feedback";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Yönetici olmayan içerik yetkilisinin menüsündeki satır. */
const contentLink = { group: "İçerik", label: "İçerik Yönetimi", href: contentHome };

/** Yöneticinin üye sayfalarından kendi alanına dönüşü. */
const adminLink = { group: "Yönetim", label: "Yönetim alanına dön", href: adminHome };

function areaOf(user: User) {
  if (isEditor(user)) return [editorNavigation, editorAccount] as const;
  if (isAdmin(user)) return [readerNavigation, roleNames.admin] as const;
  if (isReader(user)) return [readerNavigation, memberFrame.account] as const;
  if (isWriter(user)) return [writerNavigation, writerAccount] as const;
  return [memberNavigation, roleNames[user.role]] as const;
}

async function getUnreadCounts(user: User): Promise<Record<string, number>> {
  const notifications = await countUnread(user.id);
  if (!isWriter(user)) return { "/bildirimler": notifications };
  return { "/bildirimler": notifications, "/geri-bildirimler": (await getFeedback(user.id)).filter(isUnread).length };
}

/** Rolün çerçevesi; bir yayınevinde de çalışan üyenin menüsü o alana geçişle biter. */
async function getFrame(user: User, isPublisherMember: boolean) {
  const [roleNavigation, account] = areaOf(user);
  const extra = isAdmin(user) ? [adminLink] : (await getContentRights()) ? [contentLink] : [];
  const navigation = [...roleNavigation, ...extra];
  return {
    account,
    navigation: isPublisherMember ? [...navigation, publisherLink] : navigation,
    unread: isEditor(user) ? await getEditorCounts(user.id) : await getUnreadCounts(user),
  };
}

export default async function MemberLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  // Oturumu olmayanı, dönüş adresiyle birlikte sayfanın kendisi girişe yollar.
  if (!session) return children;

  const user = await asSeen(session.user);
  const member = await getSeenMember(session.user);
  const isPublisher = user.role === "publisher";

  const frame = (
    <MemberFrame
      {...(isPublisher ? await getPublisherFrame(user, member) : await getFrame(user, member !== null))}
      home={workspaceOf(user)}
      name={user.fullName}
      avatarUrl={user.avatarUrl}
    >
      <RoleViewBanner user={session.user} />
      {children}
    </MemberFrame>
  );
  return isWriter(user) ? <ColorsProvider userId={user.id}>{frame}</ColorsProvider> : frame;
}
