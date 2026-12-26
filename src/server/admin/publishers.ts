import "server-only";

import type { publisherFilters } from "@/content/admin/applications";
import type { Prisma } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import { db } from "@/server/db";
import { containing } from "@/server/search";

import { paginate } from "./paging";

export async function getPublishers({ arama, durum }: FilterValues<typeof publisherFilters>, page: number) {
  const where: Prisma.PublisherWhereInput = {
    archivedAt: null,
    active: durum ? durum === "aktif" : undefined,
    OR: arama ? containing(arama).flatMap((text) => [{ companyName: text }, { slug: text }]) : undefined,
  };
  return paginate(
    page,
    20,
    () => db().publisher.count({ where }),
    (slice) =>
      db().publisher.findMany({
        where,
        orderBy: { createdAt: "desc" },
        ...slice,
        select: {
          id: true,
          slug: true,
          companyName: true,
          active: true,
          createdAt: true,
          members: {
            where: { active: true, role: "owner" },
            orderBy: { createdAt: "asc" },
            take: 1,
            select: { user: { select: { fullName: true, email: true } } },
          },
          _count: { select: { members: { where: { active: true } }, submissions: { where: { archivedAt: null } } } },
        },
      }),
  );
}

/** Yayınevi rolünde olup hiçbir ekipte yer almayan hesaplar. */
export const getPublisherOrphans = () =>
  db().user.findMany({
    where: { role: "publisher", deletedAt: null, publisherMemberships: { none: { active: true } } },
    orderBy: { createdAt: "desc" },
    select: { id: true, publicId: true, fullName: true, email: true },
  });

export const getPublisher = (id: string) =>
  db().publisher.findUnique({
    where: { id },
    include: {
      members: {
        orderBy: [{ role: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          role: true,
          active: true,
          user: { select: { publicId: true, fullName: true, email: true, role: true, status: true } },
        },
      },
      submissions: {
        orderBy: { submittedAt: "desc" },
        take: 20,
        select: {
          id: true,
          status: true,
          submittedAt: true,
          author: { select: { fullName: true } },
          work: { select: { id: true, title: true } },
        },
      },
    },
  });

const person = { select: { publicId: true, displayName: true, fullName: true } } as const;

export const getPublisherTeam = (id: string) =>
  db().publisher.findUnique({
    where: { id },
    select: {
      publicId: true,
      companyName: true,
      active: true,
      verified: true,
      archivedAt: true,
      members: {
        orderBy: [{ active: "desc" }, { createdAt: "asc" }],
        select: {
          id: true,
          role: true,
          active: true,
          permissionOverrides: true,
          createdAt: true,
          user: { select: { ...person.select, email: true, role: true, status: true } },
        },
      },
      invitations: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          invitedEmail: true,
          role: true,
          status: true,
          permissionOverrides: true,
          createdAt: true,
          expiresAt: true,
          acceptedBy: person,
          invitedBy: person,
        },
      },
    },
  });
