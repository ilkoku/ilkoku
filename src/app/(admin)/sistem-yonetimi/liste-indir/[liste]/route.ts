import type { NextRequest } from "next/server";

import { exportsByName, exportTexts, type ExportName } from "@/content/admin/exports";
import { toDay } from "@/lib/days";
import { getSession } from "@/server/account/session";
import { isAdmin } from "@/server/admin/access";
import { createListFile } from "@/server/admin/list-exports";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

const refuse = (message: string, status: number) =>
  new Response(message, { status, headers: { ...privateHeaders, "Content-Type": "text/plain; charset=utf-8" } });

const isExport = (name: string): name is ExportName => Object.hasOwn(exportsByName, name);

export async function GET(request: NextRequest, { params }: { params: Promise<{ liste: string }> }) {
  const session = await getSession();
  if (!session || !isAdmin(session.user)) return refuse(exportTexts.forbidden, 403);

  const { liste } = await params;
  if (!isExport(liste)) return new Response(null, { status: 404 });
  const file = await createListFile(liste, Object.fromEntries(request.nextUrl.searchParams));
  if (file === null) return refuse(exportTexts.limit, 422);
  return new Response(file, {
    headers: {
      ...privateHeaders,
      "Content-Disposition": `attachment; filename="ilkoku-${exportsByName[liste].file}-${toDay(new Date())}.csv"`,
      "Content-Type": "text/csv; charset=utf-8",
    },
  });
}
