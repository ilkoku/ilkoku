import "server-only";

import { workSalePage } from "@/content/commerce";
import { writerMessages } from "@/content/writer";
import type { WorkSaleConfiguration } from "@/generated/prisma/client";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { getReaderTerms } from "@/server/contracts/reader-terms";
import { db, type Transaction } from "@/server/db";
import { visibleWork } from "@/server/reader/visible";
import { isMinor, refuseMinor } from "@/server/writer/minor";
import { lockWork } from "@/server/writer/works";

import { getAuthorAgreement, hasAccepted } from "./agreement";
import { isPaymentOpen } from "./checkout";
import { isNet, toPrice } from "./price";
import { chooseDocument, getChosenDocument, type SaleDocument } from "./sale-document";
import { currentSeller } from "./seller";

export type SaleModel = "free" | "paid";
export type AccessType = "preview" | "locked";

/** Yönetimin onayladığı satıcısı olmayan eser satışa hazır olsa da satın alınamaz. */
const approvedSeller = () => ({ where: currentSeller(new Date()), take: 1, select: { id: true } }) as const;

const activeChapters = { where: { status: { not: "archived" } }, orderBy: { position: "asc" } } as const;

export async function getSaleWorks(authorId: string) {
  const works = await db().work.findMany({
    where: { authorId, status: { not: "archived" } },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      _count: { select: { chapters: { where: activeChapters.where } } },
      saleConfiguration: { select: { saleModel: true, priceAmount: true, priceTaxTreatment: true, status: true } },
      sellerAssignments: approvedSeller(),
    },
  });
  const open = await db().work.findMany({ where: { ...visibleWork(true), authorId }, select: { id: true } });
  const openIds = new Set(open.map(({ id }) => id));

  return works.map(({ _count, saleConfiguration: sale, sellerAssignments, status, ...work }) => ({
    ...work,
    chapterCount: _count.chapters,
    isPublished: status === "published",
    isOpen: openIds.has(work.id),
    sale: sale && {
      model: sale.saleModel,
      status: waitsSeller(sale, sellerAssignments) ? ("seller" as const) : sale.status,
      ...toPrice(sale),
    },
  }));
}

const waitsSeller = ({ saleModel, status }: Pick<WorkSaleConfiguration, "saleModel" | "status">, sellers: unknown[]) =>
  saleModel === "paid" && (status === "ready" || status === "active") && sellers.length === 0;

/** Eserin satış akışındaki bütün adımların bugünkü hali; eser yazarın değilse boş. */
export async function getWorkSale(authorId: string, workId: string) {
  const work = await db().work.findFirst({
    where: { id: workId, authorId, status: { not: "archived" } },
    select: {
      id: true,
      title: true,
      chapters: {
        ...activeChapters,
        select: { id: true, title: true, position: true, commerceAccess: { select: { accessType: true } } },
      },
      saleConfiguration: true,
      publicationConsents: {
        orderBy: { confirmedAt: "desc" },
        take: 1,
        select: { publicationModel: true, confirmedAt: true },
      },
      sellerAssignments: approvedSeller(),
    },
  });
  if (!work) return null;

  const {
    saleConfiguration: sale,
    publicationConsents: [consent],
    sellerAssignments,
    chapters,
  } = work;
  const agreement = await getAuthorAgreement();
  const isAccepted = agreement !== null && (await hasAccepted(authorId, agreement));
  const isPriced = isPriceOpen(sale);
  const isPlanned = chapters.length > 0 && chapters.every(({ commerceAccess }) => commerceAccess);
  const document = await getChosenDocument(db(), workId);
  const waitsTerms = sale?.saleModel === "paid" && (await getReaderTerms()) === null;

  return {
    id: work.id,
    title: work.title,
    chapters: chapters.map(({ commerceAccess, ...chapter }) => ({ ...chapter, access: commerceAccess?.accessType ?? null })),
    isPlanned,
    sale: sale && {
      model: sale.saleModel,
      status: sale.status,
      price: sale.priceAmount === null ? null : Number(sale.priceAmount),
      isOldPrice: !isNet(sale.priceTaxTreatment) && Boolean(sale.priceAmount),
      updatedAt: sale.updatedAt,
      confirmedAt: sale.confirmedAt ?? consent?.confirmedAt ?? null,
    },
    /** Ücretli satışta fatura mı gider pusulası mı düzenlenecek; seçilmediyse boş. */
    document,
    isPriced,
    /** Yazar 18 yaşından küçükse ücretli model seçilemez. */
    isMinor: await isMinor(authorId),
    /** Okurun satın alma koşulları yürürlükte olmadan verilen onay, bölümleri kimseye açılmayacak biçimde kilitlerdi. */
    waitsTerms,
    waitsSeller: sale !== null && waitsSeller(sale, sellerAssignments),
    lastConsent: consent ?? null,
    agreement,
    isAccepted,
    canConfirm:
      isAccepted &&
      isPlanned &&
      sale !== null &&
      !lacksPrice(sale) &&
      (sale.saleModel === "free" || (document !== null && !waitsTerms)),
  };
}

type Sale = { saleModel: SaleModel; priceAmount: bigint | null; activatedAt: Date | null };

/** Ödeme açılana dek gerçek fiyatı yalnız daha önce satışa açılmış eserler taşır; diğerleri 0 TL'dir. */
const isPriceOpen = (sale: Sale | null) => Boolean(sale?.activatedAt) || isPaymentOpen();
const lacksPrice = (sale: Sale) => sale.saleModel === "paid" && isPriceOpen(sale) && !sale.priceAmount;

async function lockActiveWork(transaction: Transaction, authorId: string, workId: string) {
  const work = await lockWork(transaction, authorId, workId);
  if (work.status === "archived") throw new AccountError(writerMessages.workNotFound);
}

/** Bölümlerin erişim planı. Değişiklik, son onay yenilenene dek taslaktır. */
export const saveAccessPlan = (authorId: string, workId: string, readChoice: (chapterId: string) => AccessType) =>
  db().$transaction(async (transaction) => {
    await lockActiveWork(transaction, authorId, workId);
    const chapters = await transaction.chapter.findMany({
      where: { workId, ...activeChapters.where },
      select: { id: true },
    });
    for (const { id: chapterId } of chapters) {
      const accessType = readChoice(chapterId);
      await transaction.chapterAccess.upsert({
        where: { chapterId },
        create: { chapterId, workId, accessType },
        update: { accessType },
      });
    }
    await transaction.workSaleConfiguration.updateMany({ where: { workId }, data: { status: "draft" } });
  });

type Visitor = { ip: string | null; userAgent: string | null };

export const saveSaleModel = (
  authorId: string,
  workId: string,
  { model, price, document }: { model: SaleModel; price: number | null; document: SaleDocument | null },
  visitor: Visitor,
) =>
  db().$transaction(async (transaction) => {
    if (model === "paid") await refuseMinor(authorId, "sale", transaction);
    await lockActiveWork(transaction, authorId, workId);
    const previous = await transaction.workSaleConfiguration.findUnique({ where: { workId } });
    if (model === "paid" && isPriceOpen(previous) && !price) throw new AccountError(workSalePage.model.priceNeeded);
    if (model === "paid") await chooseDocument(transaction, { authorId, workId, document });

    const paidPrice = isPriceOpen(previous) ? BigInt(price ?? 0) : BigInt(0);
    const priceAmount = model === "paid" ? paidPrice : null;
    // İlk gerçek fiyat KDV hariç sayılır; eski fiyat kaydının anlamı sonradan değiştirilmez.
    const priceTaxTreatment =
      priceAmount && !previous?.priceAmount ? "net_plus_vat" : (previous?.priceTaxTreatment ?? "legacy_inclusive");
    const data = { saleModel: model, priceAmount, priceTaxTreatment, status: "draft" as const };

    await transaction.workSaleConfiguration.upsert({
      where: { workId },
      create: { workId, authorId, ...data },
      update: data,
    });
    if (previous?.saleModel === model && previous.priceAmount === priceAmount) return;

    await transaction.workPriceHistory.create({
      data: { workId, authorId, oldPrice: previous?.priceAmount ?? null, newPrice: priceAmount },
    });
    await audit(transaction, {
      action: "work_status_changed",
      userId: authorId,
      entity: { type: "Work", id: workId },
      details: {
        source: "writer_commerce_sale_model_saved",
        previousSaleModel: previous?.saleModel ?? null,
        saleModel: model,
        previousPriceAmount: previous?.priceAmount?.toString() ?? null,
        priceAmount: priceAmount?.toString() ?? null,
        priceTaxTreatment,
      },
      ...visitor,
    });
  });

/** Son onay: o anki plan, model ve sözleşme sürümü değişmez kayıt olarak saklanır ve yürürlüğe girer. */
export async function confirmSale(authorId: string, workId: string, visitor: Visitor) {
  const texts = workSalePage.final;
  const agreement = await getAuthorAgreement();
  if (!agreement || !(await hasAccepted(authorId, agreement))) throw new AccountError(texts.missing);
  const readerTerms = await getReaderTerms();

  await db().$transaction(async (transaction) => {
    await lockActiveWork(transaction, authorId, workId);
    const sale = await transaction.workSaleConfiguration.findUnique({ where: { workId } });
    const chapters = await transaction.chapter.findMany({
      where: { workId, ...activeChapters.where },
      orderBy: activeChapters.orderBy,
      select: { id: true, position: true, commerceAccess: { select: { accessType: true } } },
    });
    const plan = chapters.flatMap(({ id, position, commerceAccess }) =>
      commerceAccess ? [{ chapterId: id, position, accessType: commerceAccess.accessType }] : [],
    );
    if (!sale || plan.length === 0 || plan.length < chapters.length) throw new AccountError(texts.missing);
    if (sale.saleModel === "paid") await refuseMinor(authorId, "sale", transaction);
    if (lacksPrice(sale)) throw new AccountError(workSalePage.model.priceNeeded);
    if (sale.saleModel === "paid" && !readerTerms) throw new AccountError(texts.termsWait);
    const document = sale.saleModel === "paid" ? await getChosenDocument(transaction, workId) : null;
    if (sale.saleModel === "paid" && !document) throw new AccountError(workSalePage.model.document.missing);

    const confirmedAt = new Date();
    const status = sale.saleModel === "free" || isPriceOpen(sale) ? "active" : "ready";
    await transaction.workPublicationConsent.create({
      data: {
        workId,
        authorId,
        publicationModel: sale.saleModel,
        priceAmount: sale.priceAmount,
        priceTaxTreatment: sale.priceTaxTreatment,
        currency: sale.currency,
        accessPlanSnapshot: plan,
        agreementVersion: agreement.version,
        confirmedAt,
      },
    });
    await transaction.workSaleConfiguration.update({
      where: { workId },
      data: {
        status,
        agreementVersion: agreement.version,
        confirmedAt,
        activatedAt: sale.saleModel === "free" ? null : (sale.activatedAt ?? (isPriceOpen(sale) ? confirmedAt : null)),
        pausedAt: null,
      },
    });
    await audit(transaction, {
      action: "work_status_changed",
      userId: authorId,
      entity: { type: "Work", id: workId },
      details: {
        source: "writer_commerce_publication_confirmed",
        saleModel: sale.saleModel,
        priceAmount: sale.priceAmount?.toString() ?? null,
        status,
        document,
        agreementVersion: agreement.version,
      },
      ...visitor,
    });
  });
}
