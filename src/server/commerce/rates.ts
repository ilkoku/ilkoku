import "server-only";

import { defaultCommission } from "@/lib/commerce/money";
import { db } from "@/server/db";

import { usesConfirmedTerms } from "./sale";

export type CommissionSource = "work" | "author" | "general";

/** Son oran kuralı; kapatılmış kural bir üst düzeydeki orana bırakır. */
export const latestRule = () => ({
  orderBy: [{ createdAt: "desc" as const }, { id: "desc" as const }],
  take: 1,
  select: { id: true, rateBps: true, active: true },
});

type Rule = { rateBps: number; active: boolean };

/** Geçerli komisyon: esere özel oran yazara özel orandan, o da genel orandan önce gelir. */
export function resolveRate(
  workRule: Rule | undefined,
  authorRule: Rule | undefined,
): {
  source: CommissionSource;
  points: number;
} {
  if (workRule?.active) return { source: "work", points: workRule.rateBps };
  if (authorRule?.active) return { source: "author", points: authorRule.rateBps };
  return { source: "general", points: defaultCommission };
}

/** Kazanç örneğinde seçilebilen ücretli eserler, geçerli komisyon ve eserin KDV hariç fiyatı. */
export async function getEarningsPreview(authorId: string, workId: string | undefined) {
  const [authorRule] = await db().authorCommissionRateEvent.findMany({ where: { authorId, workId: null }, ...latestRule() });
  const works = await db().work.findMany({
    where: { authorId, status: { not: "archived" }, saleConfiguration: { is: { saleModel: "paid" } } },
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: {
      id: true,
      title: true,
      saleConfiguration: { select: { status: true, activatedAt: true, priceAmount: true, priceTaxTreatment: true } },
      publicationConsents: {
        orderBy: { confirmedAt: "desc" },
        take: 1,
        select: { publicationModel: true, priceAmount: true, priceTaxTreatment: true },
      },
      commissionRateEvents: latestRule(),
    },
  });
  const work = works.find(({ id }) => id === workId);
  const readNetPrice = () => {
    if (!work?.saleConfiguration) return null;
    const [consent] = work.publicationConsents;
    const terms = usesConfirmedTerms(work.saleConfiguration, consent) ? consent : work.saleConfiguration;
    return terms.priceAmount && terms.priceTaxTreatment === "net_plus_vat" ? Number(terms.priceAmount) : null;
  };

  return {
    works: works.map(({ id, title }) => ({ id, title })),
    workId: work?.id ?? null,
    commission: resolveRate(work?.commissionRateEvents.at(0), authorRule),
    netPrice: readNetPrice(),
  };
}
