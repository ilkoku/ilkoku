import "server-only";

import { deskViews, publisherAccount, publisherNavigation, publisherPaths } from "@/content/publisher";
import type { User } from "@/generated/prisma/client";
import type { Permission } from "@/lib/publisher/permissions";
import { getAgeAccess } from "@/server/age/access";
import { db } from "@/server/db";
import { countUnread } from "@/server/notifications/list";

import { hasPermission, type Member } from "./access";
import { countUnreadShares } from "./sharing";
import { deskSubmissions } from "./submissions";

/** Üyenin yetkisi olan satırlar; satırı kalmayan bölüm başlığıyla birlikte düşer. */
export function navigationOf(member: Member | null, unread: Record<string, number>) {
  // Yazar başvurusu kapalı: bu görünümler yalnız eskiden kalan başvuru varsa çıkar.
  const isEmptyView = (href: string) => (href === deskViews.pending || href === deskViews.reviewing) && !unread[href];
  const isOpen = ({ href, needs }: { href: string; needs?: Permission[] }) =>
    !isEmptyView(href) &&
    (!needs || (member !== null && needs.some((permission) => hasPermission(member, permission))));
  return publisherNavigation.flatMap(({ title, items }) =>
    items.filter(isOpen).map(({ label, href }, index) => ({ label, href, group: index === 0 ? title : undefined })),
  );
}

async function getOldSubmissionCounts(publisherId: string) {
  const count = (status: "pending" | "reviewing") =>
    db().publisherSubmission.count({ where: { ...deskSubmissions(publisherId), status } });
  return { [deskViews.pending]: await count("pending"), [deskViews.reviewing]: await count("reviewing") };
}

/** Menünün yanındaki bekleyen sayıları. */
async function getCounts(user: User, member: Member | null): Promise<Record<string, number>> {
  const notifications = { [publisherPaths.notifications]: await countUnread(user.id) };
  if (!member) return notifications;

  const { canReadAdult } = await getAgeAccess(user);
  return {
    ...notifications,
    ...(hasPermission(member, "view_submission") ? await getOldSubmissionCounts(member.publisherId) : {}),
    [publisherPaths.shared]: await countUnreadShares(member, canReadAdult),
  };
}

/** Yayınevi sayfalarının çerçevesinde görünenler. */
export async function getPublisherFrame(user: User, member: Member | null) {
  const unread = await getCounts(user, member);
  return { navigation: navigationOf(member, unread), account: member?.publisher ?? publisherAccount, unread };
}
