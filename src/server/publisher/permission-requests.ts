import "server-only";

import { permissionLabels, permissionsPage } from "@/content/publisher";
import type { Prisma } from "@/generated/prisma/client";
import { can, customPermissions, customPermissionsOf, type CustomPermission } from "@/lib/publisher/permissions";
import type { PermissionRequest } from "@/lib/publisher/types";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db, isDuplicate, type Transaction } from "@/server/db";
import { authorName } from "@/server/reader/visible";

import { activeSeat, confirmMember, hasPermission, type Member } from "./access";

const { messages } = permissionsPage;
const historyLimit = 50;
const incomingLimit = 100;
const nameSelect = { select: { displayName: true, fullName: true } } as const;
const requestInclude = { requestedBy: nameSelect, reviewedBy: nameSelect } as const;

type RequestRecord = Prisma.PublisherPermissionRequestGetPayload<{ include: typeof requestInclude }>;

/** Yetki listesi zamanla değişirse eski talepler listede kalmaz. */
const toRequests = (records: RequestRecord[]): PermissionRequest[] =>
  records.flatMap(({ permission: key, requestedBy, reviewedBy, ...request }) => {
    const permission = customPermissions.find((custom) => custom === key);
    if (!permission) return [];
    return {
      id: request.id,
      permission,
      status: request.status,
      requester: authorName(requestedBy),
      note: request.requestNote,
      reviewNote: request.reviewNote,
      reviewer: reviewedBy && authorName(reviewedBy),
      createdAt: request.createdAt.toISOString(),
      reviewedAt: request.reviewedAt?.toISOString() ?? null,
    };
  });

/** Üyenin kendi talepleri ve karar verebiliyorsa ekipten bekleyenler. */
export async function getPermissionRequests(member: Member) {
  const { id: membershipId, publisherId, userId } = member;
  const own = await db().publisherPermissionRequest.findMany({
    where: { membershipId },
    orderBy: { createdAt: "desc" },
    take: historyLimit,
    include: requestInclude,
  });
  if (!hasPermission(member, "manage_permissions")) return { own: toRequests(own), incoming: null };

  const incoming = await db().publisherPermissionRequest.findMany({
    where: { publisherId, status: "pending", requestedById: { not: userId } },
    orderBy: { createdAt: "asc" },
    take: incomingLimit,
    include: requestInclude,
  });
  return { own: toRequests(own), incoming: toRequests(incoming) };
}

const notify = (transaction: Transaction, id: string, userIds: string[], title: string, message: string) =>
  transaction.notification.createMany({
    data: userIds.map((userId) => ({
      userId,
      type: "system" as const,
      title,
      message,
      relatedEntityType: "publisher_permission_request",
      relatedEntityId: id,
    })),
  });

export async function requestPermission(member: Member, permission: CustomPermission, note: string | null) {
  const { id: membershipId, publisherId, userId } = member;
  if (hasPermission(member, permission)) throw new AccountError(messages.granted);

  try {
    await db().$transaction(async (transaction) => {
      await confirmMember(transaction, member);
      const { id } = await transaction.publisherPermissionRequest.create({
        data: {
          publisherId,
          membershipId,
          requestedById: userId,
          permission,
          requestNote: note,
          // Benzersiz anahtar: bir yetki için aynı anda tek bekleyen talep olur.
          pendingKey: `${membershipId}:${permission}`,
        },
      });
      const seats = await transaction.publisherMembership.findMany({
        where: { ...activeSeat, publisherId, userId: { not: userId } },
        select: { userId: true, role: true, permissionOverrides: true },
      });
      await notify(
        transaction,
        id,
        seats.filter((seat) => can(seat, "manage_permissions")).map((seat) => seat.userId),
        "Yeni yayınevi yetki talebi",
        `${member.name}, “${permissionLabels[permission]}” yetkisini talep etti.`,
      );
      await audit(transaction, {
        action: "publisher_permission_requested",
        userId,
        entity: { type: "PublisherPermissionRequest", id },
        details: { publisherId, membershipId, permission },
      });
    });
  } catch (error) {
    if (isDuplicate(error)) throw new AccountError(messages.pending);
    throw error;
  }
}

/** Talebi sonuçlandırır; onaylanan yetki üyenin kendi yetki listesine eklenir. */
export const reviewPermission = (member: Member, id: string, isApproved: boolean, note: string | null) =>
  db().$transaction(async (transaction) => {
    const { publisherId, userId } = member;
    await confirmMember(transaction, member, "manage_permissions");
    await transaction.$queryRaw`SELECT id FROM PublisherPermissionRequest WHERE id = ${id} FOR UPDATE`;
    const request = await transaction.publisherPermissionRequest.findFirst({
      where: { id, publisherId, status: "pending" },
    });
    const permission = customPermissions.find((key) => key === request?.permission);
    if (!request || !permission) throw new AccountError(messages.notFound);
    if (request.requestedById === userId) throw new AccountError(messages.self);

    const { membershipId, requestedById } = request;
    if (isApproved) {
      await transaction.$queryRaw`SELECT id FROM PublisherMembership WHERE id = ${membershipId} FOR UPDATE`;
      const seat = await transaction.publisherMembership.findFirst({
        where: { ...activeSeat, id: membershipId, publisherId },
      });
      if (!seat) throw new AccountError(messages.inactive);
      await transaction.publisherMembership.update({
        where: { id: membershipId },
        data: { permissionOverrides: [...new Set([...customPermissionsOf(seat), permission])] },
      });
    }

    const status = isApproved ? "approved" : "rejected";
    await transaction.publisherPermissionRequest.update({
      where: { id },
      data: { status, pendingKey: null, reviewNote: note, reviewedById: userId, reviewedAt: new Date() },
    });
    await notify(
      transaction,
      id,
      [requestedById],
      isApproved ? "Yetki talebiniz onaylandı" : "Yetki talebiniz reddedildi",
      `“${permissionLabels[permission]}” yetkisi için talebiniz ${isApproved ? "onaylandı" : "reddedildi"}.`,
    );
    await audit(transaction, {
      action: "publisher_permission_reviewed",
      userId,
      entity: { type: "PublisherPermissionRequest", id },
      details: { publisherId, membershipId, permission, status },
    });
  });
