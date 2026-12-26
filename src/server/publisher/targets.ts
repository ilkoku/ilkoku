import "server-only";

import { publisherPaths } from "@/content/publisher";
import { db } from "@/server/db";
import { relatedIds, type Related } from "@/server/notifications/list";

import { getMember, hasPermission } from "./access";

/** Yayınevi bildirimleri, üyenin yetkisi olan sayfalara götürür. */
export async function getPublisherTargets(userId: string, related: Related[]) {
  const targets = new Map<string, string>();
  const member = await getMember(userId);
  if (!member) return targets;

  const link = (type: string, path: string) => relatedIds(related, type).forEach((id) => targets.set(id, path));
  link("publisher_seat", publisherPaths.permissions);
  link("publisher_permission_request", publisherPaths.permissions);
  if (hasPermission(member, "manage_members")) link("publisher", publisherPaths.team);
  if (hasPermission(member, "view_shared_items")) link("publisher_discovery_share", publisherPaths.shared);
  if (hasPermission(member, "view_editor_requests")) link("publisher_editor_request", publisherPaths.requests);

  if (hasPermission(member, "view_submission")) {
    const submissions = await db().publisherSubmission.findMany({
      where: { publisherId: member.publisherId, archivedAt: null, id: { in: relatedIds(related, "publisher_submission") } },
      select: { id: true },
    });
    submissions.forEach(({ id }) => targets.set(id, `${publisherPaths.submissions}/${id}`));
  }
  return targets;
}
