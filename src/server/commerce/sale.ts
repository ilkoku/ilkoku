import "server-only";

import { z } from "zod";

import type { Prisma } from "@/generated/prisma/client";

/** Satış modelini ve okurun erişim hakkını çözmek için gereken alanlar. */
export const saleSelect = (readerId: string) =>
  ({
    saleConfiguration: { select: { saleModel: true, status: true, activatedAt: true, priceAmount: true } },
    publicationConsents: {
      orderBy: { confirmedAt: "desc" },
      take: 1,
      select: { publicationModel: true, priceAmount: true, accessPlanSnapshot: true },
    },
    entitlements: { where: { readerId, status: "active" }, take: 1, select: { id: true } },
  }) satisfies Prisma.WorkSelect;

type SaleFields = {
  saleConfiguration: {
    saleModel: "free" | "paid";
    status: "draft" | "ready" | "active" | "paused";
    activatedAt: Date | null;
    priceAmount: bigint | null;
  } | null;
  publicationConsents: { publicationModel: "free" | "paid"; priceAmount: bigint | null; accessPlanSnapshot: unknown }[];
  entitlements: { id: string }[];
};

type ChapterFields = { id: string; commerceAccess: { accessType: "preview" | "locked" } | null };

const accessPlan = z.array(z.object({ chapterId: z.string(), accessType: z.enum(["preview", "locked"]) })).catch([]);

const labels = {
  unset: { label: "Ücretsiz", detail: "Eser için ücretli satış açılmadı." },
  free: { label: "Ücretsiz", detail: "Eserin kayıtlı yayın modeli ücretsiz." },
  active: { label: "Ücretli", detail: "Ücretli erişim açık." },
  ready: { label: "Ücretli · Hazırlıkta", detail: "Ücretli model kaydedildi, satış henüz açılmadı." },
  paused: { label: "Ücretli · Duraklatıldı", detail: "Bu eser henüz yeni ücretli satışa açılmadı." },
  draft: { label: "Ücretli · Taslak", detail: "Bu eser henüz yeni ücretli satışa açılmadı." },
  confirmed: {
    label: "Ücretli · Son onaylı",
    detail: "Taslak değişiklikler okurlara uygulanmadı; son onaylı ücretli erişim korunuyor.",
  },
};

/** Yazarın son onayından sonra değişmemiş satış: açık ya da 0 TL ile açılmayı bekliyor. */
const isCurrent = ({ status, activatedAt }: Pick<NonNullable<SaleFields["saleConfiguration"]>, "status" | "activatedAt">) =>
  status === "active" || (status === "ready" && activatedAt === null);

/** Ücretli onaylanmış eser düzenlenirken okurlar için yazarın son onayladığı koşullar geçerlidir. */
export const usesConfirmedTerms = (
  sale: Parameters<typeof isCurrent>[0],
  consent: Pick<SaleFields["publicationConsents"][number], "publicationModel"> | undefined,
) => !isCurrent(sale) && consent?.publicationModel === "paid";

/**
 * Okur bu eserde neyi okuyabilir? Yazarın "önizleme" demediği bölüm kilitli sayılır.
 */
export function readSale({ saleConfiguration: sale, publicationConsents: [consent], entitlements }: SaleFields) {
  if (!sale) return { ...labels.unset, isRestricted: false, isFree: true, isLocked: () => false };

  const usesConfirmed = usesConfirmedTerms(sale, consent);
  const isPaid = usesConfirmed || sale.saleModel === "paid";
  const isEnforced = usesConfirmed || (isPaid && (sale.activatedAt !== null || isCurrent(sale)));
  const isRestricted = isEnforced && entitlements.length === 0;
  const confirmedPlan = new Map(
    usesConfirmed ? accessPlan.parse(consent.accessPlanSnapshot).map((item) => [item.chapterId, item.accessType]) : [],
  );

  return {
    ...(usesConfirmed ? labels.confirmed : labels[isPaid ? sale.status : "free"]),
    isRestricted,
    /** Okurdan para istenmiyor: ücretsiz eser ya da 0 TL ile edinilen eser. */
    isFree: !isPaid || Number((usesConfirmed ? consent : sale).priceAmount ?? 0) === 0,
    isLocked: ({ id, commerceAccess }: ChapterFields) =>
      isRestricted && (usesConfirmed ? confirmedPlan.get(id) : commerceAccess?.accessType) !== "preview",
  };
}
