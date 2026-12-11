import Image from "next/image";
import Link from "next/link";

import mobileLogo from "@/assets/brand/ilkoku-logo-mobile.png";
import { Card } from "@/components/ui/Card";
import { readingContent, tr } from "@/content";
import { EditorReviewBadge } from "@/features/editor-workspace/components/EditorReviewBadge";
import type { ReaderCommentFeed } from "@/features/reader/comments";
import { ReaderCommentList } from "@/features/reader/components/ReaderCommentList";
import { toggleFavoriteAction } from "@/features/reader/favorites";
import { WorkShareActions } from "@/features/reading/components/WorkShareActions";
import {
  countReadingWords,
  estimateReadingMinutes,
  getEstimatedBookPageRanges,
} from "@/features/reading/metrics";
import type { PublicWorkDetail } from "@/features/works/types";
import {
  parseWorkContentWarnings,
  workContentRatingDetails,
  workContentWarningDetails,
} from "@/lib/work-content-classification";

import "../book-showcase.css";
import { BookCover } from "./BookCover";

function formatDate(value: string | Date | null) {
  if (!value) {
    return "Henüz yayınlanmadı";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    dateStyle: "long",
  }).format(new Date(value));
}

function initials(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toLocaleUpperCase("tr");
}

function getLanguageLabel(language: string) {
  if (language === "tr") return "Türkçe";
  if (language === "en") return "İngilizce";
  return language.toLocaleUpperCase("tr");
}

function formatCommerceMoney(value: bigint, currency: string) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
  }).format(Number(value) / 100);
}

export function BookShowcase({
  canFavorite = false,
  comments,
  isFavorite = false,
  readingProgress,
  returnTo = "/",
  work,
}: {
  canFavorite?: boolean;
  comments: ReaderCommentFeed;
  isFavorite?: boolean;
  readingProgress?: {
    chapterPosition: number;
    completed: boolean;
    lastPosition: number | null;
    progressPercent: number;
  } | null;
  returnTo?: string;
  work: PublicWorkDetail;
}) {
  const completion = work.isCompleted ? 100 : 75;
  const genreLabel = work.genre ?? "Eser";
  const tags = [genreLabel, "Eser"];
  const commerce = work.commerce;
  const paidAccessActive =
    commerce?.saleModel === "paid" && commerce.enforcementActive;
  const hasPaidAccess = Boolean(commerce?.hasEntitlement);
  // Yayınevi satın almaz: teklif kabul edilip sözleşme başlayınca kilitli
  // bölümler açılır; o zamana kadar yalnız açık bölümler okunur.
  const publisherReadMode = commerce?.publisherReadMode ?? null;
  const publisherPreviewOnly =
    paidAccessActive && publisherReadMode === "preview_only";
  const purchaseAvailable = Boolean(commerce?.purchaseAvailable);
  const zeroPricePurchase =
    purchaseAvailable && commerce?.priceAmount === BigInt(0);
  const canReadChapter = (chapterId: string) =>
    !paidAccessActive ||
    hasPaidAccess ||
    commerce?.chapterAccess[chapterId] === "preview";
  const firstChapter = work.chapters[0] ?? null;
  const firstReadableChapter =
    work.chapters.find((chapter) => canReadChapter(chapter.id)) ?? null;
  const resumeChapter =
    work.chapters.find(
      (chapter) =>
        chapter.position === readingProgress?.chapterPosition &&
        canReadChapter(chapter.id),
    ) ?? firstReadableChapter;
  // Keep reading, purchase and passport links one hop from the current book.
  // Preserving the previous page inside this query caused recursive ?from= URLs.
  const bookContextPath = `/kitap/${work.slug}`;
  const encodedBookContextPath = encodeURIComponent(bookContextPath);
  // Related-book navigation only needs the immediate previous book, not the full history.
  const encodedRelatedBookReturnPath = encodeURIComponent(`/kitap/${work.slug}`);
  const firstPublishedBookItem = work.publicationBook?.items[0] ?? null;
  const hasReadableContent = Boolean(firstPublishedBookItem || firstChapter);
  const coverHref = hasReadableContent
    ? `/oku/${work.slug}/kapak?from=${encodedBookContextPath}`
    : null;
  const purchaseHref = `/satinal/${work.slug}?from=${encodedBookContextPath}`;
  const startHref =
    paidAccessActive && !hasPaidAccess
      ? resumeChapter
        ? `/oku/${work.slug}/bolum-${resumeChapter.position}?from=${encodedBookContextPath}`
        : publisherPreviewOnly
          ? null
          : purchaseHref
      : readingProgress && resumeChapter
        ? `/oku/${work.slug}/bolum-${resumeChapter.position}?from=${encodedBookContextPath}`
        : coverHref;
  const contentWarnings = parseWorkContentWarnings(work.contentWarnings);
  const rating = workContentRatingDetails[work.contentRating];
  // Kitabın toplam kelimesi yazar ekranıyla aynı kuralla: Önsöz vb. dahil,
  // otomatik oluşan İçindekiler hariç.
  const totalWords = work.publicationBook
    ? work.publicationBook.items.reduce(
        (sum, item) =>
          item.type === "special" && item.kind === "toc"
            ? sum
            : sum + countReadingWords(item.content),
        0,
      )
    : work.chapters.reduce(
        (sum, chapter) => sum + countReadingWords(chapter.content),
        0,
      );
  const {
    ranges: estimatedPageRanges,
    totalPages: estimatedTotalPages,
  } = getEstimatedBookPageRanges(work.chapters);
  const displayedTotalPages =
    work.publicationBook?.totalPages ?? estimatedTotalPages;
  // A published book has real author pages: list each chapter on the same
  // page numbers as the book's contents page, not a word-count estimate.
  const publishedPageRanges = new Map<string, { startPage: number; endPage: number }>();
  if (work.publicationBook) {
    let pageCursor = 0;
    for (const item of work.publicationBook.items) {
      const startPage = pageCursor + 1;
      pageCursor += item.layout.pageEnds.length;
      if (item.type === "chapter") {
        publishedPageRanges.set(item.chapterId, { startPage, endPage: pageCursor });
      }
    }
  }

  return (
    <div className="showcase-page">
      <a
        className="showcase-skip-link"
        href="#kitap-vitrini"
      >
        {readingContent.showcase.skip}
      </a>

      <header className="showcase-topbar">
        <nav
          className="showcase-topbar__inner"
          aria-label={readingContent.showcase.tools}
        >
          <Link
            className="showcase-back"
            href={returnTo}
          >
            <span aria-hidden="true">←</span>
            <span className="sr-only showcase-back__label">{readingContent.common.back}</span>
          </Link>

          <Link
            className="showcase-brand"
            href="/"
            aria-label={readingContent.common.homeLabel}
          >
            <Image
              src={mobileLogo}
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              priority
            />

            <span>{tr.brand.name}</span>
          </Link>

          <span
            aria-hidden="true"
            className="showcase-topbar__spacer"
          />
        </nav>
      </header>

      <main id="kitap-vitrini">
        <section
          className="showcase-hero"
          aria-labelledby="kitap-basligi"
        >
          <BookCover coverUrl={work.coverUrl} title={work.title} />

          <div className="showcase-hero__content">
            <p className="showcase-eyebrow">
              {readingContent.showcase.eyebrow}
            </p>

            <h1 id="kitap-basligi">
              {work.title}
            </h1>

            <span className="showcase-author-link">{work.authorName}</span>

            <section
              className="showcase-content-rating"
              data-unrated={work.contentRating === "unrated" ? "true" : undefined}
              aria-labelledby="icerik-sinifi"
            >
              <div>
                <span id="icerik-sinifi">İçerik ve yaş sınıfı</span>
                <strong>{rating.shortLabel}</strong>
              </div>
              {contentWarnings.length > 0 ? (
                <ul aria-label="İçerik uyarıları">
                  {contentWarnings.map((warning) => (
                    <li key={warning}>{workContentWarningDetails[warning].label}</li>
                  ))}
                </ul>
              ) : work.contentRating === "unrated" ? (
                <p>Bu eski eser henüz yazar tarafından sınıflandırılmadı. Okumadan önce eser açıklamasını değerlendirin.</p>
              ) : (
                <p>Yazar ek bir içerik uyarısı belirtmedi.</p>
              )}
              <Link href="/icerik-ve-yas-politikasi">Sınıflandırma ölçütlerini gör →</Link>
            </section>

            {commerce?.configured && commerce.saleModel === "paid" && !commerce.enforcementActive ? (
              <p className="showcase-commerce-notice">
                Ücretli eser · Hazırlıkta. Eserin ücretli modeli kayıtlıdır ancak
                şu anda satın alma etkin değildir. Ön izleme açık; kilitli bölümler yalnız erişim hakkıyla okunabilir.
              </p>
            ) : null}
            {commerce?.configured && commerce.saleModel === "free" ? (
              <p className="showcase-commerce-notice">
                Ücretsiz eser. Yayımlanmış bölümler üyelikle okunabilir.
              </p>
            ) : null}
            {publisherPreviewOnly ? (
              <p className="showcase-commerce-notice">
                Yayınevi olarak bu eserin yalnız açık bölümlerini
                okuyabilirsiniz. Kilitli bölümler, teklifiniz kabul edilip
                sözleşme süreci başladığında açılır.
              </p>
            ) : null}
            {paidAccessActive && hasPaidAccess && publisherReadMode === "contract" ? (
              <p className="showcase-commerce-notice">
                Teklifiniz kabul edildi ve sözleşme süreci başladı; tüm bölümler
                yayınevinize açık.
              </p>
            ) : null}
            {!publisherPreviewOnly && paidAccessActive && !hasPaidAccess && purchaseAvailable ? (
              <p className="showcase-commerce-notice">
                Eser erişimi:{" "}
                <strong>
                  {formatCommerceMoney(
                    commerce?.priceAmount ?? BigInt(0),
                    commerce?.currency ?? "TRY",
                  )}
                </strong>
                . Ön İzleme bölümleri okunabilir; Kilitli bölümler eser erişimi
                edinildikten sonra açılır.
              </p>
            ) : null}

            {!publisherPreviewOnly && paidAccessActive && !hasPaidAccess && !purchaseAvailable ? (
              <p className="showcase-commerce-notice">
                Satış geçici olarak kullanılamıyor. Mevcut erişim hakları korunur.
                Kilitli bölümler erişim hakkı gerektirir. Satın alma koşulları
                tamamlanana kadar yeni sipariş verilemez; ön izleme açıktır.
              </p>
            ) : null}

            <div className="showcase-primary-actions">
              {startHref && (
                <Link
                  className="button button--primary showcase-cta"
                  href={startHref}
                >
                  <span className="button__label">
                    <span aria-hidden="true">📖</span>{" "}
                    {readingProgress ? "Okumaya Devam Et" : "Okumaya Başla"}
                  </span>
                </Link>
              )}

              <Link
                className="button button--outline"
                href={`/kitap/${work.slug}/pasaport?from=${encodedBookContextPath}`}
              >
                Eser Pasaportu
              </Link>

              <WorkShareActions
                authorName={work.authorName}
                genre={work.genre}
                title={work.title}
                workSlug={work.slug}
              />

              {canFavorite && (
                <form action={toggleFavoriteAction}>
                  <input name="workId" type="hidden" value={work.id} />

                  <input
                    name="returnPath"
                    type="hidden"
                    value={bookContextPath}
                  />
                  <button className="button button--outline" type="submit">
                    {isFavorite
                      ? "Beğeniyi Kaldır"
                      : "Beğen"}
                  </button>
                </form>
              )}
            </div>

            <dl className="showcase-metadata">
              <div>
                <dt>{readingContent.common.category}</dt>
                <dd>{genreLabel}</dd>
              </div>

              <div>
                <dt>Dil</dt>
                <dd>{getLanguageLabel(work.language)}</dd>
              </div>

              <div>
                <dt>Tamamlanma durumu</dt>
                <dd>
                  {work.isCompleted ? "Tamamlandı" : "Devam ediyor"}
                </dd>
              </div>

              <div>
                <dt>{readingContent.common.totalChapters}</dt>
                <dd>{work.chapterCount}</dd>
              </div>

              <div>
                <dt>
                  {paidAccessActive && !hasPaidAccess
                    ? "Okunabilir kelime"
                    : "Toplam kelime"}
                </dt>
                <dd>{totalWords.toLocaleString("tr-TR")}</dd>
              </div>

              <div>
                <dt>{work.publicationBook ? "Yayın kitap sayfası" : "Yaklaşık kitap sayfası"}</dt>
                <dd>{work.publicationBook ? displayedTotalPages : `≈ ${displayedTotalPages}`}</dd>
              </div>

              <div>
                <dt>Profesyonel editör</dt>
                <dd>
                  {work.editorReviewStatus === "in_progress" ||
                  work.editorReviewStatus === "completed" ? (
                    <EditorReviewBadge status={work.editorReviewStatus} />
                  ) : (
                    "Henüz incelenmedi"
                  )}
                </dd>
              </div>

              <div>
                <dt>
                  {readingContent.showcase.publicationDate}
                </dt>
                <dd>{formatDate(work.publishedAt)}</dd>
              </div>
            </dl>

            <div className="showcase-progress">
              <div>
                <span>
                  {readingContent.common.completion}
                </span>

                <strong>%{completion}</strong>
              </div>

              <progress
                max={100}
                value={completion}
                aria-label={readingContent.common.completionLabel(
                  completion,
                )}
              >
                %{completion}
              </progress>
            </div>

            {readingProgress && (
              <div className="showcase-progress">
                <div>
                  <span>Okuma ilerlemen</span>
                  <strong>%{readingProgress.progressPercent}</strong>
                </div>

                <progress
                  aria-label={`Okuma ilerlemesi yüzde ${readingProgress.progressPercent}`}
                  max={100}
                  value={readingProgress.progressPercent}
                >
                  %{readingProgress.progressPercent}
                </progress>
              </div>
            )}

          </div>
        </section>

        <div className="showcase-content-grid">
          <div className="showcase-main-column">
            <section
              className="showcase-section"
              aria-labelledby="tanitim-basligi"
            >
              <div className="showcase-section__heading">
                <p>
                  {readingContent.showcase.introduction}
                </p>

                <h2 id="tanitim-basligi">
                  {readingContent.showcase.backCover}
                </h2>
              </div>

              <p className="showcase-synopsis">
                {work.description ??
                  "Yazar bu eser için henüz bir tanıtım metni eklemedi."}
              </p>

              <ul
                className="showcase-tags"
                aria-label={readingContent.showcase.tags}
              >
                {Array.from(
                  new Set(
                    tags
                      .map((tag) => tag.trim())
                      .filter(Boolean),
                  ),
                ).map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </section>

            <section
              className="showcase-section"
              aria-labelledby="bolumler-basligi"
            >
              <div className="showcase-section__heading">
                <p>Okuma sırası</p>
                <h2 id="bolumler-basligi">Bölümler</h2>
              </div>

              {work.chapters.length > 0 ? (
                <div className="showcase-chapter-list">
                  {work.chapters.map((chapter, index) => {
                    const readable = canReadChapter(chapter.id);
                    const accessType =
                      commerce?.chapterAccess[chapter.id] ?? "locked";
                    const readingMinutes = readable
                      ? estimateReadingMinutes(chapter.content)
                      : null;
                    const publishedRange = publishedPageRanges.get(chapter.id);
                    const pageRange =
                      readable && !(paidAccessActive && !hasPaidAccess)
                        ? publishedRange ?? estimatedPageRanges.get(chapter.id)
                        : null;
                    const pagePrefix = publishedRange ? "kitap s." : "tahmini kitap s.";
                    const pageLabel = pageRange
                      ? pageRange.startPage === pageRange.endPage
                        ? `${pagePrefix} ${pageRange.startPage}`
                        : `${pagePrefix} ${pageRange.startPage}–${pageRange.endPage}`
                      : null;
                    const chapterHref = readable
                      ? index === 0 && !readingProgress && startHref
                        ? startHref
                        : `/oku/${work.slug}/bolum-${chapter.position}?from=${encodedBookContextPath}`
                      : publisherPreviewOnly
                        ? null
                        : purchaseHref;
                    const accessLabel =
                      paidAccessActive && !hasPaidAccess
                        ? accessType === "preview"
                          ? "Ön İzleme · Ücretsiz okunabilir"
                          : publisherPreviewOnly
                            ? "Kilitli · Sözleşme başlayınca açılır"
                            : purchaseAvailable
                            ? zeroPricePurchase
                              ? "Kilitli · Eser erişimi 0 TL"
                              : "Kilitli · Ücretli erişime dahildir"
                            : "Kilitli · Erişim koşulları hazırlanıyor"
                        : hasPaidAccess && paidAccessActive
                          ? publisherReadMode === "contract"
                            ? "Sözleşme süreci · Yayınevine açık"
                            : "Erişim hakkı aktif · Okunabilir"
                          : commerce?.configured && commerce.saleModel === "paid"
                            ? accessType === "preview"
                              ? "Ön İzleme · Hazırlıkta okunabilir"
                              : "Kilitli planlandı · Şimdilik okunabilir"
                            : "Yayında · Üyelikle okunabilir";

                    return (
                      <article
                        className="showcase-chapter-card"
                        key={chapter.id}
                      >
                        <div>
                          <span>{chapter.position}. Bölüm</span>
                          <h2>{chapter.title}</h2>
                          <p>
                            {readable && readingMinutes !== null
                              ? `${readingMinutes} dakika okuma${pageLabel ? ` · ${pageLabel}` : ""}`
                              : publisherPreviewOnly
                                ? "Teklif kabul edilip sözleşme başlayınca açılır"
                                : "İçerik satın alma sonrasında açılır"}
                          </p>
                        </div>

                        <div className="showcase-chapter-card__status">
                          <p>{accessLabel}</p>
                        </div>

                        {chapterHref ? (
                          <Link
                            className="button button--outline"
                            href={chapterHref}
                          >
                            {!readable
                              ? zeroPricePurchase
                                ? "0 TL ile satın al"
                                : purchaseAvailable
                                  ? "Erişimi Aç"
                                  : "Erişim koşullarını gör"
                              : index === 0
                                ? "Okumaya Başla"
                                : "Bölümü Oku"}
                          </Link>
                        ) : (
                          <span
                            aria-disabled="true"
                            className="button button--outline"
                          >
                            {publisherPreviewOnly ? "Kilitli" : "Satış geçici olarak kapalı"}
                          </span>
                        )}
                      </article>
                    );
                  })}
                </div>
              ) : (
                <Card className="workspace-empty">
                  <h3>Henüz yayımlanmış bölüm bulunmuyor</h3>
                  <p>
                    Yazar ilk bölümü yayımladığında burada görünecek.
                  </p>
                </Card>
              )}
            </section>

            <section
              className="showcase-section"
              aria-labelledby="yorumlar-basligi"
            >
              <div className="showcase-section__heading showcase-section__heading--row">
                <div>
                  <p>
                    {
                      readingContent.showcase
                        .readerOpinions
                    }
                  </p>

                  <h2 id="yorumlar-basligi">
                    {
                      readingContent.showcase
                        .latestComments
                    }
                  </h2>
                </div>

                <span>
                  {comments.total.toLocaleString(
                    "tr-TR",
                  )} yorum
                </span>
              </div>

              <div
                className="showcase-comments"
                aria-label={
                  readingContent.showcase
                    .latestFiveComments
                }
              >
                <ReaderCommentList
                  emptyText="Bu eser için henüz okur yorumu yok."
                  feed={comments}
                />
              </div>
            </section>
          </div>

          <aside
            className="showcase-aside"
            aria-label={
              readingContent.showcase.authorInfo
            }
          >
            <Card
              className="showcase-author-card"
              id="yazar"
            >
              <p className="showcase-eyebrow">
                {readingContent.showcase.author}
              </p>

              <div className="showcase-author-card__identity">
                <span
                  className="showcase-avatar"
                  role="img"
                  aria-label={`${work.authorName} profil fotoğrafı`}
                >
                  {initials(work.authorName)}
                </span>

                <div>
                  <strong>{work.authorName}</strong>
                  <small>
                    {readingContent.showcase.novelist}
                  </small>
                </div>
              </div>

              <p>
                Bu yazarın yayımlanmış diğer eserleri varsa aşağıdaki
                “Aynı Yazarın Diğer Eserleri” bölümünde gösterilir.
              </p>
            </Card>
          </aside>
        </div>

        <section
          className="showcase-similar"
          aria-labelledby="ayni-yazar-basligi"
        >
          <div className="showcase-section__heading">
            <p>Yazarın dünyası</p>
            <h2 id="ayni-yazar-basligi">
              Aynı Yazarın Diğer Eserleri
            </h2>
          </div>

          {work.sameAuthorWorks.length > 0 ? (
            <div className="showcase-similar__grid">
              {work.sameAuthorWorks.map((related, index) => (
                <Card
                  className="showcase-similar-card"
                  key={related.id}
                  variant="hover"
                >
                  <BookCover
                    compact
                    title={related.title}
                    variant={
                      (["one", "two", "three"] as const)[index % 3]
                    }
                  />
                  <div>
                    <span>{related.genre ?? "Tür belirtilmedi"}</span>
                    <h3>{related.title}</h3>
                    <p>{related.authorName}</p>
                    <Link
                      className="showcase-text-link"
                      href={`/kitap/${related.slug}?from=${encodedRelatedBookReturnPath}`}
                    >
                      Eseri İncele <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="workspace-empty">
              <h3>Yazarın başka yayımlanmış eseri bulunmuyor</h3>
              <p>Yeni eserler yayımlandığında burada yer alacak.</p>
            </Card>
          )}
        </section>

        {work.similarWorks.length > 0 ? (
        <section
          className="showcase-similar"
          id="benzer-eserler"
          aria-labelledby="benzer-basligi"
        >
          <div className="showcase-section__heading">
            <p>
              {readingContent.showcase.continueReading}
            </p>

            <h2 id="benzer-basligi">
              {readingContent.showcase.similarWorks}
            </h2>
          </div>

          <div className="showcase-similar__grid">
            {work.similarWorks.map((related, index) => (
              <Card
                className="showcase-similar-card"
                key={related.id}
                variant="hover"
              >
                <BookCover
                  compact
                  title={related.title}
                  variant={
                    (["one", "two", "three"] as const)[index % 3]
                  }
                />
                <div>
                  <span>{related.genre ?? "Tür belirtilmedi"}</span>
                  <h3>{related.title}</h3>
                  <p>{related.authorName}</p>
                  <Link
                    className="showcase-text-link"
                    href={`/kitap/${related.slug}?from=${encodedRelatedBookReturnPath}`}
                  >
                    Eseri İncele <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>
        ) : null}
      </main>
    </div>
  );
}
