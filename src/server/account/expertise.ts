import "server-only";

import { messages } from "@/content/account";
import { isKnownGenre } from "@/lib/writer/genres";
import type { Transaction } from "@/server/db";
import { text } from "@/server/form";

import { AccountError } from "./error";

/** Editör adayının başvururken yazdığı; onaylanınca Editörler sayfasında görünür. */
export type EditorExpertise = { genres: string[]; bio: string };

export function readExpertise(form: FormData): EditorExpertise {
  const genres = form.getAll("genres").map(String).filter(isKnownGenre);
  if (genres.length === 0) throw new AccountError(messages.expertiseRequired);
  const bio = text(form, "bio").trim();
  if (bio.length > 600) throw new AccountError(messages.bioLong, "bio");
  return { genres, bio };
}

/** Uzmanlık, profildeki tür listesine yazılır; boş bırakılan tanıtım eskisini silmez. */
export async function saveExpertise(transaction: Transaction, userId: string, { genres, bio }: EditorExpertise) {
  const writingGenres = JSON.stringify(genres);
  await transaction.profile.upsert({
    where: { userId },
    create: { userId, writingGenres },
    update: { writingGenres },
  });
  if (bio) await transaction.user.update({ where: { id: userId }, data: { bio } });
}
