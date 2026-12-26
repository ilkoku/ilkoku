import { FavoriteButton } from "@/components/reader/FavoriteButton";
import site from "@/components/ui/site.module.css";
import { getSession } from "@/server/account/session";
import { isApprovedEditor } from "@/server/editor/access";
import { toggleFavoriteAction as toggleEditorFavorite } from "@/server/editor/work-actions";
import { isEditorFavorite } from "@/server/editor/works";
import { isReader } from "@/server/reader/access";
import { toggleFavoriteAction } from "@/server/reader/actions";
import { isFavoriteWork } from "@/server/reader/works";

/** Giriş yapmış üyeye eser sayfasında favori düğmesi; editörde eser, editör favorilerine girer. */
export async function BookFavorite({ workId, title }: { workId: string; title: string }) {
  const session = await getSession();
  if (!session) return null;

  const { user, userId } = session;
  const asEditor = await isApprovedEditor(user);
  if (!asEditor && !isReader(user)) return null;

  return (
    <form action={asEditor ? toggleEditorFavorite : toggleFavoriteAction}>
      <input type="hidden" name="work" value={workId} />
      <FavoriteButton
        isFavorite={await (asEditor ? isEditorFavorite(userId, workId) : isFavoriteWork(userId, workId))}
        name={title}
        labels={{ add: "Favoriye Ekle", remove: "Favoriden Çıkar" }}
        className={site.secondary}
      />
    </form>
  );
}
