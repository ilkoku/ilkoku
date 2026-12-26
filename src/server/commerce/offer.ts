import "server-only";

import type { Transaction } from "@/server/db";
import { authorName, visibleWork } from "@/server/reader/visible";

import { isNet } from "./price";
import { usesConfirmedTerms } from "./sale";
import { currentSeller } from "./seller";

const offerSelect = (readerId: string) => ({
  id: true,
  slug: true,
  title: true,
  contentRating: true,
  authorId: true,
  author: { select: { displayName: true, fullName: true } },
  saleConfiguration: {
    select: { saleModel: true, status: true, activatedAt: true, priceAmount: true, priceTaxTreatment: true },
  },
  publicationConsents: {
    orderBy: { confirmedAt: "desc" as const },
    take: 1,
    select: { publicationModel: true, priceAmount: true, priceTaxTreatment: true },
  },
  entitlements: {
    where: { readerId, status: "active" as const },
    take: 1,
    select: { order: { select: { orderNo: true } } },
  },
  sellerAssignments: { where: currentSeller(new Date()), take: 1, include: { legalParty: true, authorization: true } },
});

/** Siparişe yazılacak satıcı bilgisi; resmî kimliği eksik satıcı satış yapamaz. */
function readSeller(assignment: { id: string; legalParty: Party; authorization: Rights | null } | undefined) {
  if (!assignment) return null;
  const { id, legalParty: party, authorization: rights } = assignment;
  const { legalName, taxIdentifier, legalAddress, contactEmail } = party;
  if (!legalName || !taxIdentifier || !legalAddress || !contactEmail || !rights?.documentHash) return null;
  return {
    legalPartyId: party.id,
    sellerAssignmentId: id,
    authorizationId: rights.id,
    sellerMode: "third_party" as const,
    sellerName: legalName,
    sellerTaxIdentifier: taxIdentifier,
    sellerAddress: legalAddress,
    sellerEmail: contactEmail,
    sellerPhone: party.contactPhone,
    rightsDocumentHash: rights.documentHash,
  };
}

type Party = {
  id: string;
  legalName: string | null;
  taxIdentifier: string | null;
  legalAddress: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
};
type Rights = { id: string; documentHash: string | null };

/**
 * Okurun bu eseri hangi koşullarla alabileceği: `free` ücretsiz okunur, `zero` 0 TL ile edinilir,
 * `priced` ödenerek alınır, `closed` ücretli olduğu halde henüz satışa açılmamıştır.
 */
export async function getOffer(database: Transaction, slug: string, readerId: string) {
  const work = await database.work.findFirst({
    where: { AND: [visibleWork(true), { slug }] },
    select: offerSelect(readerId),
  });
  if (!work) return null;

  const {
    saleConfiguration: sale,
    publicationConsents: [consent],
    entitlements: [entitlement],
    sellerAssignments: [assignment],
  } = work;
  const usesConfirmed = sale !== null && usesConfirmedTerms(sale, consent);
  const terms = usesConfirmed ? consent : sale;
  const price = Number(terms?.priceAmount ?? 0);
  const isActive = usesConfirmed || sale?.status === "active";

  const readState = () => {
    if (!usesConfirmed && sale?.saleModel !== "paid") return "free" as const;
    if (isActive && price > 0) return "priced" as const;
    const isOpenForFree = price === 0 && !sale?.activatedAt && (usesConfirmed || sale?.status === "ready");
    return isOpenForFree ? ("zero" as const) : ("closed" as const);
  };

  return {
    id: work.id,
    slug: work.slug,
    title: work.title,
    author: authorName(work.author),
    authorId: work.authorId,
    isAdult: work.contentRating === "adult_18",
    state: readState(),
    price,
    isNetPrice: isNet(terms?.priceTaxTreatment ?? ""),
    seller: readSeller(assignment),
    /** Eser zaten okurunsa siparişin numarası; siparişsiz verilen erişimde numara boştur. */
    owned: entitlement ? { orderNo: entitlement.order?.orderNo ?? null } : null,
  };
}

export type Offer = NonNullable<Awaited<ReturnType<typeof getOffer>>>;
