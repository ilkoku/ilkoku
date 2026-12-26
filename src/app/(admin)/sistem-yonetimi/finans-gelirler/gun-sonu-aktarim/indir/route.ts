import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { dayClosePage, financePaths } from "@/content/admin/finance";
import { closedPeriod } from "@/lib/days";
import { getSession } from "@/server/account/session";
import { isAdmin } from "@/server/admin/access";
import { createDayClose, isEmptyDay } from "@/server/admin/day-close";

const { errors } = dayClosePage;
const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

const refuse = (message: string, status: number) =>
  new Response(message, { status, headers: { ...privateHeaders, "Content-Type": "text/plain; charset=utf-8" } });

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session || !isAdmin(session.user)) return refuse(errors.forbidden, 403);

  const day = request.nextUrl.searchParams.get("gun") ?? "";
  const range = closedPeriod(day, new Date());
  if (!range) return refuse(errors.day, 422);

  // Boş günde dosya inmez; form sayfası o gün hareket olmadığını söyler.
  if (await isEmptyDay(range)) redirect(`${financePaths.dayClose}?bos=${day}`);

  const file = await createDayClose(day, range);
  if (!file) return refuse(errors.limit, 422);
  return new Response(file, {
    headers: {
      ...privateHeaders,
      "Content-Disposition": `attachment; filename="ilkoku-gun-sonu-${day}.zip"`,
      "Content-Type": "application/zip",
    },
  });
}
