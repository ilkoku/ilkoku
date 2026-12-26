import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { accountPath } from "@/lib/account";
import { getSession } from "@/server/account/session";
import { verifyEmail } from "@/server/account/verification";

const notices = { verified: "email-dogrulandi", already: "email-zaten-dogru", invalid: "baglanti-gecersiz" } as const;

/** Doğrulama e-postasındaki bağlantı. Adresi canlıdakiyle aynıdır; eski e-postalar da çalışır. */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  const result = token === null ? "invalid" : await verifyEmail(token);
  const page = (await getSession()) ? accountPath : "/giris";

  redirect(`${page}?durum=${notices[result]}`);
}
