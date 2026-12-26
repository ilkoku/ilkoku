import "server-only";

import { cookies } from "next/headers";

import type { FlashName } from "@/content/flash";
import { flashCookie } from "@/lib/flash";

/** Yönlendirmeden önce çağrılır; sonuç, açılan sayfada görünür. */
export async function setFlash(name: FlashName) {
  (await cookies()).set(flashCookie, name, { path: "/", sameSite: "lax", maxAge: 60 });
}
