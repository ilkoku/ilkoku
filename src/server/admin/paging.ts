import "server-only";

import type { AdminPage } from "@/lib/admin/filters";

type Slice = { skip: number; take: number };

/** İstenen sayfayı getirir; sayfa listenin sonundan büyükse son sayfa gelir. */
export async function paginate<Row>(
  page: number,
  pageSize: number,
  count: () => Promise<number>,
  find: (slice: Slice) => Promise<Row[]>,
): Promise<AdminPage<Row>> {
  const total = await count();
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(page, pageCount);
  const rows = await find({ skip: (current - 1) * pageSize, take: pageSize });
  return { rows, total, page: current, pageCount, pageSize };
}
