import "server-only";

import { createHash } from "node:crypto";

import type { DayCloseTable } from "@/content/admin/day-close";
import { buildDayClose, tableFile } from "@/lib/commerce/day-close";
import type { Period } from "@/lib/days";
import { createZip } from "@/lib/zip";
import { db } from "@/server/db";

import { reviewInclude } from "./order-reviews";

const rowLimit = 5000;

/** Günün siparişi, iadesi ve finans hareketi. */
async function countDay({ start, end }: Period) {
  const inDay = { gte: start, lt: end };
  return Promise.all([
    db().order.count({ where: { status: { in: ["paid", "refunded"] }, paidAt: inDay } }),
    db().refund.count({ where: { status: "processed", processedAt: inDay } }),
    db().financialLedger.count({ where: { createdAt: inDay } }),
  ]);
}

export const isEmptyDay = async (period: Period) => (await countDay(period)).every((count) => count === 0);

/** Günün dosyası; kayıt sayısı tek dosyaya sığmıyorsa boş döner. */
export async function createDayClose(day: string, { start, end }: Period) {
  const inDay = { gte: start, lt: end };
  const saleWhere = { status: { in: ["paid" as const, "refunded" as const] }, paidAt: inDay };
  const refundWhere = { status: "processed" as const, processedAt: inDay };
  const counts = await countDay({ start, end });
  if (counts.some((count) => count > rowLimit)) return null;

  const [orders, refunds, entries] = await Promise.all([
    db().order.findMany({ where: saleWhere, orderBy: [{ paidAt: "asc" }, { id: "asc" }], include: reviewInclude }),
    db().refund.findMany({
      where: refundWhere,
      orderBy: [{ processedAt: "asc" }, { id: "asc" }],
      include: {
        order: {
          select: {
            orderNo: true,
            paidAt: true,
            finalAmount: true,
            refunds: { where: { status: "processed" }, select: { amount: true, processedAt: true } },
            financialLedgerEntries: { select: { entryType: true, amount: true } },
          },
        },
      },
    }),
    db().financialLedger.findMany({
      where: { createdAt: inDay },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      include: { order: { select: { orderNo: true } }, author: { select: { publicId: true } } },
    }),
  ]);

  const tables = buildDayClose({ end, orders, refunds, entries });
  const files = Object.entries(tables).map(([table, rows]) => tableFile(table as DayCloseTable, rows));
  const manifest = {
    gun: day,
    saatDilimi: "Europe/Istanbul",
    paraBirimi: "TRY",
    not: "Muhasebe ön hazırlığıdır; fatura, beyan ya da ödeme emri değildir.",
    dosyalar: files.map(({ name, data, rowCount }) => ({
      ad: name,
      satir: rowCount,
      sha256: createHash("sha256").update(data).digest("hex"),
    })),
  };
  return createZip([...files, { name: "manifest.json", data: Buffer.from(JSON.stringify(manifest, null, 2)) }]);
}
