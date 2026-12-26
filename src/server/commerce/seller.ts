import "server-only";

import type { Prisma } from "@/generated/prisma/client";

/**
 * Eserin yürürlükteki satıcısı: kimliği doğrulanmış ve esere özel, süresi geçmemiş satış yetkisi
 * onaylanmış yazar. `currentKey` bir eserde aynı anda en çok bir geçerli satıcı olmasını sağlar.
 */
export const currentSeller = (now: Date) =>
  ({
    status: "approved",
    mode: "third_party",
    currentKey: { not: null },
    revokedAt: null,
    legalParty: { is: { kind: { not: "platform" }, ownerUserId: { not: null }, verificationStatus: "verified" } },
    authorization: {
      is: {
        status: "verified",
        revokedAt: null,
        documentHash: { not: null },
        OR: [{ validUntil: null }, { validUntil: { gt: now } }],
      },
    },
  }) satisfies Prisma.WorkSellerAssignmentWhereInput;

/** Okurun parasını ödediği ya da erişim hakkı süren eser. */
export const soldWork = {
  OR: [{ entitlements: { some: { status: "active" } } }, { commerceOrders: { some: { status: "paid" } } }],
} satisfies Prisma.WorkWhereInput;

/** Yayımlanmış ve ücretli satışa hazırlanmış eser. */
export const sellableWork = {
  isActive: true,
  archivedAt: null,
  status: "published",
  saleConfiguration: { is: { saleModel: "paid", status: { in: ["ready", "active"] } } },
} satisfies Prisma.WorkWhereInput;

/** Yazarı satışı onaylamış, yönetimin satıcı ve yetki onayını bekleyen eser. */
export const waitsSeller = (now: Date) =>
  ({ ...sellableWork, sellerAssignments: { none: currentSeller(now) } }) satisfies Prisma.WorkWhereInput;
