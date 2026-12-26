import { cookies, draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { contentPaths, textPath } from "@/content/cms/navigation";
import { requireContentRights } from "@/server/content/access";
import { findText } from "@/server/content/text-list";

const lastTextCookie = "ilkoku_onizleme";

/** Önizlemeyi açıp metnin sayfasına, kapatıp düzenleyicisine götürür. */
export async function GET({ nextUrl: { searchParams } }: NextRequest) {
  await requireContentRights();
  const preview = await draftMode();
  const store = await cookies();

  if (searchParams.has("kapat")) {
    preview.disable();
    const last = store.get(lastTextCookie)?.value;
    store.delete(lastTextCookie);
    redirect(last ? textPath(last) : contentPaths.texts);
  }

  const text = await findText(searchParams.get("metin") ?? "");
  if (!text) redirect(contentPaths.texts);
  preview.enable();
  store.set(lastTextCookie, text.id, { httpOnly: true, sameSite: "lax", path: "/" });
  redirect(text.path);
}
