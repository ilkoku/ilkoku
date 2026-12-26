import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { roleView } from "@/content/admin/role-view";
import { publisherMessages } from "@/content/publisher";
import type { Prisma, PublisherMemberRole, User } from "@/generated/prisma/client";
import { can, permissionsOf, type Permission } from "@/lib/publisher/permissions";
import { AccountError } from "@/server/account/error";
import { getRoleView } from "@/server/account/role-view";
import { requireActor, requireUser } from "@/server/account/session";
import { deniedPath, requireAge } from "@/server/age/access";
import { db, type Transaction } from "@/server/db";
import { authorName } from "@/server/reader/visible";

export const openPublisher = { active: true, archivedAt: null, verified: true } satisfies Prisma.PublisherWhereInput;

/** Hesabı açık üyelerin, onaylı yayınevindeki geçerli üyelikleri. */
export const activeSeat = {
  active: true,
  publisher: { is: openPublisher },
  user: { is: { status: "active", isBanned: false, deletedAt: null } },
} satisfies Prisma.PublisherMembershipWhereInput;

/** Yayınevi adına çalışan üye. Yetkiyi hesabın rolü değil, yayınevindeki üyelik verir. */
export type Member = {
  id: string;
  userId: string;
  name: string;
  role: PublisherMemberRole;
  publisherId: string;
  publisher: string;
  permissions: Permission[];
};

export const getMember = cache(async (userId: string): Promise<Member | null> => {
  const seat = await db().publisherMembership.findFirst({
    where: { ...activeSeat, userId },
    orderBy: { createdAt: "asc" },
    include: {
      publisher: { select: { companyName: true } },
      user: { select: { displayName: true, fullName: true } },
    },
  });
  return (
    seat && {
      id: seat.id,
      userId,
      name: authorName(seat.user),
      role: seat.role,
      publisherId: seat.publisherId,
      publisher: seat.publisher.companyName,
      permissions: permissionsOf(seat),
    }
  );
});

/** Üyenin bağlı olduğu yayınevini yönetim kapattı ya da arşivledi mi? */
export const hasClosedPublisher = async (userId: string) =>
  (await db().publisherMembership.count({ where: { userId, active: true, publisher: { is: { NOT: openPublisher } } } })) > 0;

/** Yöneticinin gezdiği yayınevindeki yeri: gerçek bir üyelik değildir, yalnız sayfaları açar. */
async function getViewedSeat(user: User): Promise<Member | null> {
  const view = await getRoleView(user);
  if (view?.role !== "publisher") return null;
  const publisher = await db().publisher.findFirst({
    where: { ...openPublisher, id: view.publisherId },
    select: { companyName: true },
  });
  return (
    publisher && {
      id: "",
      userId: user.id,
      name: authorName(user),
      role: view.memberRole,
      publisherId: view.publisherId,
      publisher: publisher.companyName,
      permissions: permissionsOf({ role: view.memberRole, permissionOverrides: null }),
    }
  );
}

/** Sayfaların gösterdiği üye: rol görünümündeki yöneticide seçtiği yayınevi, diğerlerinde kendi üyeliği. */
export const getSeenMember = async (user: User) => (await getViewedSeat(user)) ?? getMember(user.id);

export const hasPermission = ({ permissions }: Member, permission: Permission) => permissions.includes(permission);

/** Yayınevi sayfalarının kapısı: oturum, üyelik, yaş bilgisi ve verilen yetkilerden en az biri. */
export async function requireMember(path: string, ...permissions: Permission[]) {
  const user = await requireUser(path);
  const member = await getSeenMember(user);
  if (!member) redirect(deniedPath("publisher"));
  if (permissions.length > 0 && !permissions.some((permission) => hasPermission(member, permission))) {
    redirect(deniedPath("publisher-permission"));
  }

  const age = await requireAge(user, path);
  return { user, member, age };
}

/** Düğme ve form işlemlerinde üye: sayfa kapısından geçmiş olsa da yetki yeniden denetlenir. */
export async function getActingMember(permission?: Permission): Promise<Member> {
  const user = await requireActor();
  if (await getRoleView(user)) throw new AccountError(roleView.refused.title);
  const member = await getMember(user.id);
  if (!member) throw new AccountError(publisherMessages.noMembership);
  if (permission && !hasPermission(member, permission)) throw new AccountError(publisherMessages.forbidden);
  return member;
}

/**
 * İşlem sürerken üyeliği kilitler ve yetkiyi yeniden okur: o sırada kapatılan üyelik ya da geri
 * alınan yetkiyle kayıt değiştirilemez.
 */
export async function confirmMember(transaction: Transaction, member: Member, permission?: Permission) {
  await transaction.$queryRaw`SELECT id FROM PublisherMembership WHERE id = ${member.id} FOR UPDATE`;
  const seat = await transaction.publisherMembership.findFirst({ where: { ...activeSeat, id: member.id } });
  if (!seat || (permission && !can(seat, permission))) throw new AccountError(publisherMessages.forbidden);
}

/** Sayfa bağlantılarından, üyenin yetkisi olanlar. */
export const openLinks = <Link extends { needs: Permission[] }>(member: Member, links: Link[]) =>
  links.filter(({ needs }) => needs.some((permission) => hasPermission(member, permission)));
