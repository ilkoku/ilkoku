import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import type { Transaction } from "@/server/db";

const activeMember = {
  active: true,
  user: { is: { status: "active", isBanned: false, deletedAt: null } },
} satisfies Prisma.PublisherMembershipWhereInput;

/** Yayınevinin çalışanlarına bildirim bırakır. */
export async function notifyPublisher(
  transaction: Transaction,
  { publisherId, id }: { publisherId: string; id: string },
  texts: { title: string; message: string },
) {
  const members = await transaction.publisherMembership.findMany({
    where: { ...activeMember, publisherId },
    select: { userId: true },
  });
  await transaction.notification.createMany({
    data: members.map(({ userId }) => ({
      ...texts,
      userId,
      type: "system" as const,
      relatedEntityType: "publisher_submission",
      relatedEntityId: id,
    })),
  });
}
