import type { Metadata } from "next";
import type { ReactNode } from "react";

import { WorkFrame } from "@/components/admin/WorkFrame";
import { contentArea, contentPaths, workAreas } from "@/content/cms/navigation";
import { getContentRights } from "@/server/content/access";
import { countNewMessages } from "@/server/content/messages";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function ContentLayout({ children }: { children: ReactNode }) {
  const rights = await getContentRights();
  // Yetkisi olmayanı, dönüş adresiyle birlikte sayfanın kendisi yollar.
  if (!rights) return children;

  const { displayName, fullName, email } = rights.user;
  return (
    <WorkFrame
      area={contentArea(rights)}
      areas={rights.isAdmin ? workAreas : []}
      member={{ name: displayName ?? fullName, email }}
      counts={rights.canPublish ? { [contentPaths.messages]: await countNewMessages() } : {}}
    >
      {children}
    </WorkFrame>
  );
}
