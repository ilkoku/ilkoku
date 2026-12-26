import "server-only";

import type { logFilters, securityFilters } from "@/content/admin/audit";
import type { Prisma } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import { inDays, startOfDay } from "@/lib/days";
import { db } from "@/server/db";
import { containing } from "@/server/search";

import { auditDetails, actionLabel, readMetadata } from "./audit-label";
import { paginate } from "./paging";
import { matchesPerson } from "./people";

const personSelect = { select: { publicId: true, displayName: true, fullName: true, email: true } } as const;

/** Adresin yalnız ilk iki parçası yönetim ekranına çıkar. */
function maskAddress(address: string | null) {
  if (!address) return null;
  const separator = address.includes(":") ? ":" : ".";
  return `${address.split(separator).slice(0, 2).join(separator)}${separator}…`;
}

export async function getLogs({ kullanici, islem, baslangic, bitis }: FilterValues<typeof logFilters>, page: number) {
  const where: Prisma.AuditLogWhereInput = {
    action: islem,
    createdAt: inDays(baslangic, bitis),
    actor: kullanici ? { is: matchesPerson(kullanici) } : undefined,
  };
  const logs = await paginate(
    page,
    30,
    () => db().auditLog.count({ where }),
    (slice) => db().auditLog.findMany({ where, orderBy: { createdAt: "desc" }, ...slice, include: { actor: personSelect } }),
  );
  return {
    ...logs,
    rows: logs.rows.map(({ id, action, actor, entityType, entityId, metadata, ipAddress, userAgent, createdAt }) => {
      const values = readMetadata(metadata);
      return {
        id,
        label: actionLabel(action, values),
        details: auditDetails(values),
        actor,
        entityType,
        entityId,
        address: maskAddress(ipAddress),
        hasClient: userAgent !== null,
        createdAt,
      };
    }),
  };
}

export async function countAccess() {
  const count = (where?: Prisma.ReadingAccessWhereInput) => db().readingAccess.count({ where });
  const [total, watched, mobile, recent] = await Promise.all([
    count(),
    count({ riskLevel: "watch" }),
    count({ deviceClass: { in: ["mobile", "tablet"] } }),
    count({ lastSeenAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }),
  ]);
  return { total, watched, mobile, recent };
}

export async function getAccessRecords(
  { arama, risk, cihaz, baslangic }: FilterValues<typeof securityFilters>,
  page: number,
) {
  const where: Prisma.ReadingAccessWhereInput = {
    riskLevel: risk,
    deviceClass: cihaz,
    lastSeenAt: baslangic ? { gte: startOfDay(baslangic) } : undefined,
    OR: arama
      ? [
          { user: { is: matchesPerson(arama) } },
          ...containing(arama).flatMap((text) => [
            { work: { is: { OR: [{ publicId: text }, { title: text }] } } },
            { chapter: { is: { title: text } } },
          ]),
        ]
      : undefined,
  };
  const now = new Date();
  const records = await paginate(
    page,
    30,
    () => db().readingAccess.count({ where }),
    (slice) =>
      db().readingAccess.findMany({
        where,
        orderBy: [{ riskLevel: "desc" }, { lastSeenAt: "desc" }],
        ...slice,
        select: {
          id: true,
          deviceClass: true,
          riskLevel: true,
          riskScore: true,
          riskFlags: true,
          viewCount: true,
          openedAt: true,
          lastSeenAt: true,
          user: personSelect,
          work: { select: { id: true, publicId: true, title: true } },
          chapter: { select: { position: true, title: true } },
          session: { select: { expiresAt: true } },
        },
      }),
  );
  return {
    ...records,
    rows: records.rows.map(({ session, ...record }) => ({
      ...record,
      session: session === null ? ("none" as const) : session.expiresAt > now ? ("open" as const) : ("expired" as const),
    })),
  };
}
