import type { Metadata } from "next";
import type { ReactNode } from "react";

import { WorkFrame } from "@/components/admin/WorkFrame";
import { adminArea, adminHome } from "@/content/admin/navigation";
import { workAreas } from "@/content/cms/navigation";
import { closestPath } from "@/lib/closest-path";
import { getSession } from "@/server/account/session";
import { queueItems, type QueueKey } from "@/content/admin/dashboard";
import { isAdmin } from "@/server/admin/access";
import { getQueue } from "@/server/admin/queue";
import { countUnread } from "@/server/notifications/list";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Bekleyen işin sayısı, yapılacağı sayfanın menü bağlantısında görünür. */
async function getMenuCounts() {
  const queue = Object.entries(await getQueue()) as [QueueKey, number][];
  const pages = adminArea.groups.flatMap(({ links }) => links.map(({ href }) => href)).filter((href) => href !== adminHome);
  const counts: Record<string, number> = {};
  for (const [key, count] of queue) {
    const page = closestPath(pages, queueItems[key].href.split("?")[0]);
    if (page) counts[page] = (counts[page] ?? 0) + count;
  }
  return counts;
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  // Yetkisi olmayanı, dönüş adresiyle birlikte sayfanın kendisi yollar.
  if (!session || !isAdmin(session.user)) return children;

  const { displayName, fullName, email } = session.user;
  return (
    <WorkFrame
      area={adminArea}
      areas={workAreas}
      counts={{ ...(await getMenuCounts()), "/bildirimler": await countUnread(session.user.id) }}
      member={{ name: displayName ?? fullName, email }}
    >
      {children}
    </WorkFrame>
  );
}
