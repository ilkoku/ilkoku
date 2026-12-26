import "server-only";

import { db } from "@/server/db";
import { sha256 } from "@/server/account/token";

/** Okurun satın alırken onayladığı koşulların şablonu. */
export const readerTermsCode = "ILKOKU_READER_DIGITAL_CONTENT_PURCHASE";

const draftNote = "nihai hukuki metnin hazırlanacağı çalışma alanıdır";

/** Nihai metin yerine çalışma notu duruyorsa okura gösterilemez. */
export function isPlaceholder(body: string) {
  const text = body.trim().toLocaleLowerCase("tr");
  return text === "" || text.startsWith("çalışma taslağı") || text.includes(draftNote);
}

/** Yürürlükteki satın alma koşulları; nihai metin yürürlüğe alınmadıysa boş. */
export async function getReaderTerms() {
  const terms = await db().contractTemplate.findUnique({
    where: { code: readerTermsCode, active: true, lifecycleStatus: "active" },
    select: { title: true, body: true, version: true },
  });
  return terms && !isPlaceholder(terms.body) ? { ...terms, version: String(terms.version), hash: sha256(terms.body) } : null;
}

export type ReaderTerms = NonNullable<Awaited<ReturnType<typeof getReaderTerms>>>;
