import { after } from "next/server";

import { getSession } from "@/server/account/session";
import { getLiveNotices } from "@/server/content/notices";
import { publishDueSoon } from "@/server/content/publish";
import { hasDatabase } from "@/server/database-address";

/** Ziyaretçinin göreceği duyurular. Her sayfa sorduğu için zamanı gelen taslaklar da burada yayınlanır. */
export async function GET() {
  if (!hasDatabase()) return Response.json([]);
  after(publishDueSoon);
  const session = await getSession();
  return Response.json(await getLiveNotices(session?.user.role ?? null), { headers: { "Cache-Control": "no-store" } });
}
