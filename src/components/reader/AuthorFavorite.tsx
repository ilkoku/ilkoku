import { getSession } from "@/server/account/session";
import { isReader } from "@/server/reader/access";
import { toggleFavoriteAuthorAction } from "@/server/reader/actions";
import { getAuthorFavorite } from "@/server/reader/authors";

import { FavoriteButton } from "./FavoriteButton";

type AuthorFavoriteProps = { authorId: string; name: string; className: string };

/** Okura, yazarı favorisine ekleme düğmesi; favori yazarın yeni eseri bildirimle haber verilir. */
export async function AuthorFavorite({ authorId, name, className }: AuthorFavoriteProps) {
  const session = await getSession();
  if (!session || !isReader(session.user)) return null;

  const isFavorite = await getAuthorFavorite(session.userId, authorId);
  return isFavorite === null ? null : (
    <form action={toggleFavoriteAuthorAction}>
      <input type="hidden" name="author" value={authorId} />
      <FavoriteButton
        isFavorite={isFavorite}
        name={name}
        labels={{ add: "Yazarı Favorile", remove: "Yazarı Favoriden Çıkar" }}
        className={className}
      />
    </form>
  );
}
