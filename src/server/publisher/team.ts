import "server-only";

import { invitationPage, permissionLabels, publisherPaths, roleLabels, teamPage } from "@/content/publisher";
import type { User } from "@/generated/prisma/client";
import { customPermissionsOf, grantedBy, type CustomPermission, type TeamRole } from "@/lib/publisher/permissions";
import type { TeamInvitation, TeamMember } from "@/lib/publisher/types";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { createToken, sha256 } from "@/server/account/token";
import { db, type Transaction } from "@/server/db";
import { appUrl } from "@/server/mail/letter";
import { authorName } from "@/server/reader/visible";

import { confirmMember, hasPermission, type Member } from "./access";

const invitationDays = 7;
const nameSelect = { select: { displayName: true, fullName: true } } as const;

/** Ekip listesi. Yönetme yetkisi olmayan üye yalnız kendisini görür. */
export async function getTeam(member: Member): Promise<{ members: TeamMember[]; invitations: TeamInvitation[] | null }> {
  const canManage = hasPermission(member, "manage_members");
  const { publisherId } = member;
  const seats = await db().publisherMembership.findMany({
    where: { publisherId, ...(canManage ? {} : { id: member.id }) },
    orderBy: [{ active: "desc" }, { createdAt: "asc" }],
    include: { user: { select: { ...nameSelect.select, email: true } } },
  });
  const members = seats.map((seat) => ({
    id: seat.id,
    name: authorName(seat.user),
    email: seat.user.email,
    role: seat.role,
    isActive: seat.active,
    isSelf: seat.id === member.id,
    permissions: customPermissionsOf(seat),
  }));
  if (!canManage) return { members, invitations: null };

  const invitations = await db().publisherInvitation.findMany({
    where: { publisherId },
    orderBy: { createdAt: "desc" },
    include: { invitedBy: nameSelect, acceptedBy: nameSelect },
  });
  const now = new Date();
  return {
    members,
    invitations: invitations.map((invitation) => ({
      id: invitation.id,
      email: invitation.invitedEmail,
      role: invitation.role,
      status: invitation.status === "pending" && invitation.expiresAt <= now ? "expired" : invitation.status,
      permissions: customPermissionsOf(invitation),
      invitedBy: authorName(invitation.invitedBy),
      acceptedBy: invitation.acceptedBy && authorName(invitation.acceptedBy),
      createdAt: invitation.createdAt.toISOString(),
      expiresAt: invitation.expiresAt.toISOString(),
    })),
  };
}

const record = (transaction: Transaction, member: Member, source: string, details: Record<string, unknown>) =>
  audit(transaction, {
    action: "publisher_status_changed",
    userId: member.userId,
    entity: { type: "publisher", id: member.publisherId },
    details: { source, ...details },
  });

const { news } = teamPage.members;

/** Üyeye ekipteki yerinin değiştiğini söyler. */
const tell = (transaction: Transaction, { publisherId }: Member, userId: string, title: string, message: string) =>
  transaction.notification.create({
    data: { userId, type: "system", title, message, relatedEntityType: "publisher_seat", relatedEntityId: publisherId },
  });

/** Yönetilebilir üyeliği kilitler; sahibin ve kendisinin yerini kimse bu ekrandan değiştiremez. */
async function lockSeat(transaction: Transaction, member: Member, id: string) {
  await transaction.$queryRaw`SELECT id FROM PublisherMembership WHERE id = ${id} FOR UPDATE`;
  const seat = await transaction.publisherMembership.findFirst({
    where: { id, publisherId: member.publisherId, role: { not: "owner" }, userId: { not: member.userId } },
  });
  if (!seat) throw new AccountError(teamPage.members.forbidden);
  return seat;
}

export type SeatSettings = { role: TeamRole; permissions: CustomPermission[] };

export const updateMember = (member: Member, id: string, { role, permissions }: SeatSettings) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "manage_members");
    const seat = await lockSeat(transaction, member, id);

    const granted = grantedBy(member.permissions, permissions, customPermissionsOf(seat));
    await transaction.publisherMembership.update({
      where: { id },
      data: { role, permissionOverrides: granted },
    });
    await record(transaction, member, "publisher_member_updated", {
      memberId: id,
      memberUserId: seat.userId,
      oldRole: seat.role,
      newRole: role,
      oldPermissions: customPermissionsOf(seat),
      newPermissions: granted,
    });
    const { title, message } = news.updated;
    await tell(transaction, member, seat.userId, title, message(member.publisher, roleLabels[role]));
  });

/** Üyeyi ekipten çıkarır ya da geri alır; kaydı ve yetkileri silinmez. */
export const setMemberActive = (member: Member, id: string, isActive: boolean) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "manage_members");
    const { userId, role, active } = await lockSeat(transaction, member, id);
    if (active === isActive) return;
    if (isActive) {
      const elsewhere = await transaction.publisherMembership.count({
        where: { userId, active: true, publisherId: { not: member.publisherId } },
      });
      if (elsewhere > 0) throw new AccountError(teamPage.members.elsewhere);
    }

    await transaction.publisherMembership.update({ where: { id }, data: { active: isActive } });
    await record(transaction, member, "publisher_member_updated", {
      memberId: id,
      memberUserId: userId,
      oldActive: active,
      newActive: isActive,
    });
    const { title, message } = isActive ? news.restored : news.removed;
    await tell(transaction, member, userId, title, message(member.publisher, roleLabels[role]));
  });

/** Davet açar; bağlantının anahtarı yalnız bu çağrının sonucunda görünür, veritabanında özeti durur. */
export async function invite(member: Member, email: string, { role, permissions: wanted }: SeatSettings) {
  const permissions = grantedBy(member.permissions, wanted);
  const { token, tokenHash } = createToken();
  const { publisherId } = member;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + invitationDays * 24 * 60 * 60 * 1000);

  await db().$transaction(async (transaction) => {
    // Aynı adrese eşzamanlı iki davet açılmasın.
    await transaction.$queryRaw`SELECT id FROM Publisher WHERE id = ${publisherId} FOR UPDATE`;
    await confirmMember(transaction, member, "manage_members");

    const pending = { publisherId, invitedEmail: email, status: "pending" } as const;
    await transaction.publisherInvitation.updateMany({
      where: { ...pending, expiresAt: { lte: now } },
      data: { status: "expired" },
    });
    const seat = await transaction.publisherMembership.findFirst({
      where: { publisherId, user: { is: { email } } },
      select: { active: true },
    });
    if (seat) throw new AccountError(seat.active ? teamPage.invite.alreadyMember : teamPage.invite.formerMember);
    if (await transaction.publisherInvitation.count({ where: pending })) {
      throw new AccountError(teamPage.invite.alreadyPending);
    }

    const { id } = await transaction.publisherInvitation.create({
      data: { ...pending, invitedById: member.userId, role, permissionOverrides: permissions, tokenHash, expiresAt },
    });
    await record(transaction, member, "publisher_invitation_created", {
      invitationId: id,
      invitedEmail: email,
      invitedRole: role,
    });
  });

  return {
    publisher: member.publisher,
    inviter: member.name,
    role: roleLabels[role],
    permissions: permissions.map((key) => permissionLabels[key]),
    url: `${appUrl}${publisherPaths.invitation}/${token}`,
  };
}

export const cancelInvitation = (member: Member, id: string) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "manage_members");
    const { count } = await transaction.publisherInvitation.updateMany({
      where: { id, publisherId: member.publisherId, status: "pending" },
      data: { status: "cancelled", cancelledAt: new Date() },
    });
    if (count === 0) throw new AccountError(teamPage.invitations.notPending);
    await record(transaction, member, "publisher_invitation_cancelled", { invitationId: id });
  });

const findInvitation = (database: Transaction, token: string) =>
  database.publisherInvitation.findFirst({
    where: { tokenHash: sha256(token), publisher: { is: { active: true, verified: true, archivedAt: null } } },
    include: {
      invitedBy: { select: { id: true, email: true, emailVerified: true, displayName: true, fullName: true } },
      publisher: { select: { companyName: true } },
    },
  });

const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Davetin sayfada anlatılacak hâli; bağlantı geçersizse boş. */
export async function getInvitation(token: string, user: User | null) {
  const invitation = await findInvitation(db(), token);
  if (!invitation) return null;

  const { status, expiresAt, invitedEmail } = invitation;
  const stateOf = () => {
    if (status !== "pending") return status;
    if (expiresAt <= new Date()) return "expired";
    if (!user) return "signedOut";
    return sameEmail(user.email, invitedEmail) ? "open" : "otherAccount";
  };
  return {
    publisher: invitation.publisher.companyName,
    inviter: authorName(invitation.invitedBy),
    email: invitedEmail,
    role: roleLabels[invitation.role],
    permissions: customPermissionsOf(invitation).map((key) => permissionLabels[key]),
    state: stateOf(),
  };
}

/** Daveti kabul eder, üyeliği açar ve davet eden kişiye haber verir; e-postanın bilgilerini döndürür. */
export const acceptInvitation = (user: User, token: string) =>
  db().$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT id FROM PublisherInvitation WHERE tokenHash = ${sha256(token)} FOR UPDATE`;
    const invitation = await findInvitation(transaction, token);
    const now = new Date();
    if (!invitation || invitation.status !== "pending" || invitation.expiresAt <= now) {
      throw new AccountError(invitationPage.unavailable);
    }
    if (!sameEmail(user.email, invitation.invitedEmail)) {
      throw new AccountError(invitationPage.otherAccount(invitation.invitedEmail, user.email));
    }

    const { id, publisherId, role, invitedBy, publisher } = invitation;
    const elsewhere = await transaction.publisherMembership.count({
      where: { userId: user.id, active: true, publisherId: { not: publisherId } },
    });
    if (elsewhere > 0) throw new AccountError(invitationPage.otherMembership);

    await transaction.publisherInvitation.update({
      where: { id },
      data: { status: "accepted", acceptedAt: now, acceptedById: user.id },
    });
    const seat = { role, active: true, permissionOverrides: customPermissionsOf(invitation) };
    await transaction.publisherMembership.upsert({
      where: { publisherId_userId: { publisherId, userId: user.id } },
      create: { publisherId, userId: user.id, ...seat },
      update: seat,
    });
    await transaction.notification.create({
      data: {
        userId: invitedBy.id,
        type: "system",
        title: "Yayınevi ekip daveti kabul edildi",
        message: `${authorName(user)}, ${publisher.companyName} ekip davetini kabul etti.`,
        relatedEntityType: "publisher",
        relatedEntityId: publisherId,
      },
    });
    return { publisher: publisher.companyName, recipient: invitedBy.emailVerified ? invitedBy : null };
  });
