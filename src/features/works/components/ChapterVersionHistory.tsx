import {
  deleteEmptyChapterAction,
  restoreChapterAction,
  rewriteChapterAction,
} from "@/features/works/chapter-archive-actions";
import { getChapterVersions } from "@/features/works/chapter-management";

type ChapterVersionHistoryProps = {
  authorId: string;
  chapterId: string;
  isEmpty: boolean;
};

const versionDateFormat = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Istanbul",
});

/**
 * Eser Sayfası'nda her bölümün altında açılan sürüm geçmişi. "Yeniden yaz" ve
 * "Geri yükle" mevcut metni önce sürüm olarak saklar; hiçbir metin kaybolmaz.
 */
export async function ChapterVersionHistory({
  authorId,
  chapterId,
  isEmpty,
}: ChapterVersionHistoryProps) {
  const versions = await getChapterVersions(authorId, chapterId);

  return (
    <details className="chapter-version-history">
      <summary className="button button--outline">
        Sürüm Geçmişi ({versions.length})
      </summary>

      <div className="workspace-edit-form">
        {versions.length ? (
          versions.map((version) => (
            <form
              action={restoreChapterAction}
              className="workspace-edit-form__row"
              key={version.id}
            >
              <input name="chapterId" type="hidden" value={chapterId} />
              <input name="versionId" type="hidden" value={version.id} />
              <p>
                <strong>Sürüm {version.versionNumber}</strong>
                {" · "}
                {versionDateFormat.format(version.createdAt)}
              </p>
              <button className="button button--outline" type="submit">
                Bu Sürümü Geri Yükle
              </button>
            </form>
          ))
        ) : (
          <p>Henüz kayıtlı eski sürüm yok.</p>
        )}

        <p>
          Geri yükleme ve yeniden yazma, bölümün şu anki metnini önce yeni bir
          sürüm olarak saklar. Yayındaki bölüm okurdan kalkmaz; değişiklik
          yeniden yayınladığında okura geçer.
        </p>

        {isEmpty ? (
          <form action={deleteEmptyChapterAction}>
            <input name="chapterId" type="hidden" value={chapterId} />
            <button className="button button--outline" type="submit">
              Boş Bölümü Sil
            </button>
          </form>
        ) : (
          <form action={rewriteChapterAction}>
            <input name="chapterId" type="hidden" value={chapterId} />
            <button className="button button--outline" type="submit">
              Bölümü Saklayıp Baştan Yaz
            </button>
          </form>
        )}
      </div>
    </details>
  );
}
