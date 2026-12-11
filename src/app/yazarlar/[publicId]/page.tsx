import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { canAccessReaderWorkspace } from "@/features/auth/data";
import { getPublicAuthorById } from "@/features/public-discovery/library";
import { PublicHubShell } from "@/features/public-discovery/PublicHubShell";
import {
  getReaderAuthorFavoriteStatus,
  toggleReaderAuthorFavoriteAction,
} from "@/features/reader/author-favorites";
import { getCurrentUser } from "@/lib/auth/current-user";
import { normalizeGenreLabel } from "@/lib/genre-system";
import { safeOneHopReturnPath } from "@/lib/one-hop-return-path.mjs";
import { isSearchIndexExcludedPublicWorkSlug } from "@/lib/public-content-safety";
import { publicTaxonomySlug } from "@/lib/public-taxonomy";
import { publicBrandSocialImage } from "@/lib/public-brand";
import { workContentRatingDetails } from "@/lib/work-content-classification";
import "../reader-author-favorites.css";

const baseUrl = "https://ilkoku.com";
const MAX_RETURN_PATH_LENGTH = 1500;

type AuthorPageProps = {
  params: Promise<{ publicId: string }>;
  searchParams: Promise<{ from?: string }>;
};

function authorName(author: { displayName: string | null; fullName: string }) {
  return author.displayName ?? author.fullName;
}

function description(value: string | null) {
  const normalized =
    value?.replace(/\s+/gu, " ").trim() ||
    "Yazar bu eser için henüz bir tanıtım metni eklemedi.";
  return normalized.length > 190
    ? `${normalized.slice(0, 187).trimEnd()}...`
    : normalized;
}

function safeReturnPath(value: string | undefined) {
  return safeOneHopReturnPath(value, "/yazarlar", MAX_RETURN_PATH_LENGTH);
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: AuthorPageProps): Promise<Metadata> {
  const { publicId } = await params;
  const author = await getPublicAuthorById(publicId);

  if (!author) {
    return {
      title: "Yazar bulunamadı | İlkOku",
      robots: { index: false, follow: false },
    };
  }

  const name = authorName(author);
  const canonical = `/yazarlar/${author.publicId}`;
  const title = `${name} — Eserleri | İlkOku`;
  const metaDescription = `İlkOku’da ${name} tarafından yayımlanan ${author.works.length} Türkçe eseri keşfedin. Bu yazarın kitap türlerini, bölüm sayılarını ve eser pasaportlarını inceleyin.`;
  const hasIndexableWorks = author.works.some(
    (work) => !isSearchIndexExcludedPublicWorkSlug(work.slug),
  );

  return {
    title,
    description: metaDescription,
    alternates: { canonical },
    robots: { index: hasIndexableWorks, follow: true },
    openGraph: {
      type: "profile",
      locale: "tr_TR",
      url: canonical,
      title,
      description: metaDescription,
      images: [{ url: publicBrandSocialImage, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: metaDescription,
      images: [publicBrandSocialImage],
    },
  };
}

export default async function PublicAuthorPage({
  params,
  searchParams,
}: AuthorPageProps) {
  const [{ publicId }, query, user] = await Promise.all([
    params,
    searchParams,
    getCurrentUser(),
  ]);
  const author = await getPublicAuthorById(publicId);
  if (!author) notFound();

  const readerUser =
    user && canAccessReaderWorkspace(user.role) && user.status === "active"
      ? user
      : null;
  const isFavorite = readerUser
    ? await getReaderAuthorFavoriteStatus(readerUser.id, author.publicId)
    : false;
  const name = authorName(author);
  const profilePath = `/yazarlar/${author.publicId}`;
  const returnTo = safeReturnPath(query.from);
  const profileContextPath = query.from
    ? `${profilePath}?from=${encodeURIComponent(returnTo)}`
    : profilePath;
  const canonical = `${baseUrl}${profilePath}`;
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      name: `${name} — İlkOku yazar vitrini`,
      url: canonical,
      inLanguage: "tr-TR",
      mainEntity: {
        "@type": "Person",
        name,
        url: canonical,
        // Individual works have their own canonical Book pages; Person does
        // not support the workExample property in schema.org.

      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: `${baseUrl}/` },
        { "@type": "ListItem", position: 2, name: "Yazarlar", item: `${baseUrl}/yazarlar` },
        { "@type": "ListItem", position: 3, name, item: canonical },
      ],
    },
  ];

  return (
    <PublicHubShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schemas).replace(/</g, "\\u003c"),
        }}
      />

      <main className="public-hub__container">
        <header className="public-hub__hero">
          <p className="public-hub__eyebrow">YAZAR VİTRİNİ</p>
          <h1>{name}</h1>
          <p>
            Bu vitrinde yalnız yazarın keşfe açtığı Türkçe eserler bulunur.
            Taslaklar, özel çalışmalar ve kişisel hesap bilgileri gösterilmez.
          </p>
          {readerUser ? (
            <form action={toggleReaderAuthorFavoriteAction}>
              <input name="authorPublicId" type="hidden" value={author.publicId} />
              <input name="returnPath" type="hidden" value={profileContextPath} />
              <button className="reader-author-card__favorite" type="submit">
                {isFavorite ? "Yazarı Favoriden Çıkar" : "Yazarı Favorile"}
              </button>
            </form>
          ) : null}
          <p>
            <Link prefetch={false} href={returnTo}>← Geldiğin sayfaya dön</Link>
          </p>
        </header>

        <section aria-labelledby="yazar-eserleri" className="public-hub__section">
          <div className="public-hub__section-heading">
            <h2 id="yazar-eserleri">Keşfe açık eserler</h2>
            <span>{author.works.length} eser</span>
          </div>

          <div className="public-hub__grid">
            {author.works.map((work) => {
              const genre = work.genre?.trim();
              const supportedGenre = normalizeGenreLabel(genre);
              const bookHref = `/kitap/${work.slug}?from=${encodeURIComponent(profilePath)}`;
              const passportHref = `/kitap/${work.slug}/pasaport?from=${encodeURIComponent(profilePath)}`;

              return (
                <article className="public-hub-card" key={work.slug}>
                  <div className="public-hub-card__meta">
                    {supportedGenre ? (
                      <Link prefetch={false}
                        href={`/turler/${publicTaxonomySlug(supportedGenre)}?from=${encodeURIComponent(profilePath)}`}
                      >
                        {genre}
                      </Link>
                    ) : (
                      <span>{genre || "Tür belirtilmedi"}</span>
                    )}
                    <span>{work._count.chapters} bölüm</span>
                    <span>
                      {workContentRatingDetails[work.contentRating].shortLabel}
                    </span>
                  </div>
                  <h2>
                    <Link prefetch={false} href={bookHref}>{work.title}</Link>
                  </h2>
                  <p className="public-hub-card__description">
                    {description(work.description)}
                  </p>
                  <div className="public-hub-card__footer">
                    <time dateTime={work.publishedAt?.toISOString()}>
                      {work.publishedAt
                        ? new Intl.DateTimeFormat("tr-TR", {
                            timeZone: "Europe/Istanbul",
                            dateStyle: "medium",
                          }).format(work.publishedAt)
                        : "Tarih belirtilmedi"}
                    </time>
                    <Link prefetch={false} href={passportHref}>Pasaport →</Link>
                    <Link prefetch={false} href={bookHref}>Eseri incele →</Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </PublicHubShell>
  );
}
