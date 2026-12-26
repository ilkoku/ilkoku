import "server-only";

import type { emailFilters } from "@/content/admin/emails";
import type { Prisma } from "@/generated/prisma/client";
import type { FilterValues } from "@/lib/admin/filters";
import { startOfDay, toDay } from "@/lib/days";
import { templatesNamed } from "@/lib/mail-templates";
import { db } from "@/server/db";
import { containing } from "@/server/search";

import { paginate } from "./paging";

export async function countEmails() {
  const count = (where?: Prisma.EmailDeliveryWhereInput) => db().emailDelivery.count({ where });
  const today = { gte: startOfDay(toDay(new Date())) };
  const [total, sent, failed, pending] = await Promise.all([
    count(),
    count({ createdAt: today, status: "sent" }),
    count({ createdAt: today, status: "failed" }),
    count({ status: "pending" }),
  ]);
  return { total, sent, failed, pending };
}

export function getEmails({ arama, durum, duzen, baslangic }: FilterValues<typeof emailFilters>, page: number) {
  const where: Prisma.EmailDeliveryWhereInput = {
    status: durum,
    deliveryMode: duzen,
    createdAt: baslangic ? { gte: startOfDay(baslangic) } : undefined,
    OR: arama
      ? [
          ...containing(arama).flatMap((text) => [{ toAddress: text }, { subject: text }]),
          { template: { in: [arama, ...templatesNamed(arama)] } },
        ]
      : undefined,
  };
  return paginate(
    page,
    30,
    () => db().emailDelivery.count({ where }),
    (slice) => db().emailDelivery.findMany({ where, orderBy: { createdAt: "desc" }, ...slice }),
  );
}
