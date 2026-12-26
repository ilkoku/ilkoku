import type { Metadata } from "next";
import type { ReactNode } from "react";

import { MemberFrame } from "@/components/member/MemberFrame";
import { RoleViewBanner } from "@/components/member/RoleViewBanner";
import { FreshFrame } from "@/components/publisher/FreshFrame";
import { asSeen } from "@/server/account/role-view";
import { getSession } from "@/server/account/session";
import { workspaceOf } from "@/server/account/workspace";
import { getSeenMember } from "@/server/publisher/access";
import { getPublisherFrame } from "@/server/publisher/navigation";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Menü hesabın rolüne değil, yayınevindeki yetkilere göre kurulur; ekipte başka rolden üyeler de çalışır. */
export default async function PublisherLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  // Oturumu olmayanı, dönüş adresiyle birlikte sayfanın kendisi girişe yollar.
  if (!session) return children;

  const { user } = session;
  const frame = await getPublisherFrame(user, await getSeenMember(user));
  return (
    <MemberFrame {...frame} home={workspaceOf(await asSeen(user))} name={user.fullName} avatarUrl={user.avatarUrl}>
      <FreshFrame />
      <RoleViewBanner user={user} />
      {children}
    </MemberFrame>
  );
}
