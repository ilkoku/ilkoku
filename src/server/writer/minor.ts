import "server-only";

import { writerMessages } from "@/content/writer";
import { AccountError } from "@/server/account/error";
import { getAgeAccess } from "@/server/age/access";
import type { Transaction } from "@/server/db";

/** 18 yaşını doldurmamış yazar 18+ eser yayımlayamaz ve ücretli satış hazırlayamaz. */
export const isMinor = async (writerId: string, transaction?: Transaction) =>
  !(await getAgeAccess({ id: writerId, role: "writer" }, transaction)).isAdult;

export async function refuseMinor(
  writerId: string,
  message: keyof typeof writerMessages.minor,
  transaction?: Transaction,
) {
  if (await isMinor(writerId, transaction)) throw new AccountError(writerMessages.minor[message]);
}
