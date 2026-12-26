import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BookAuthor } from "@/components/book/BookAuthor";
import { BookChapters } from "@/components/book/BookChapters";
import { BookFavorite } from "@/components/book/BookFavorite";
import { BookHero } from "@/components/book/BookHero";
import { BookReading } from "@/components/book/BookReading";
import { BookRoleActions } from "@/components/book/BookRoleActions";
import { BookTopbar } from "@/components/book/BookTopbar";
import { MoreByAuthor } from "@/components/book/MoreByAuthor";
import styles from "@/components/book/book.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { searchDescriptions } from "@/content/catalog";
import { isDiscoverable, type PublicWork } from "@/lib/catalog";
import type { SearchParams } from "@/lib/catalog/query";
import { excerpt, shortDate } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { bookPagePath, safeReturnPath, withReturnPath } from "@/lib/return-path";
import { absoluteUrl, breadcrumbs, organization } from "@/lib/structured-data";
import { getSession } from "@/server/account/session";
import { findBook, findBookTitle } from "@/server/catalog/books";
import { findAuthor } from "@/server/catalog/listing";
import { getBookSale } from "@/server/commerce/listing";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

const describe = (work: PublicWork) =>
  searchDescriptions[work.slug] ??
  excerpt(work.description, 160, `${work.title}, ${work.author.name} tarafından İlkOku'da yayımlanan bir eser.`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = await findBookTitle((await params).slug);
  if (!work) return { title: "Eser bulunamadı | İlkOku", robots: { index: false, follow: false } };

  return pageMetadata({
    title: `${work.title} — ${work.author.name} | ${work.genre} | İlkOku`,
    description: describe(work),
    path: `/kitap/${work.slug}`,
    indexed: isDiscoverable(work.slug),
    image: work.coverUrl ? { url: work.coverUrl, alt: `${work.title} kapak görseli` } : undefined,
  });
}

export default async function BookPage({ params, searchParams }: Props) {
  const [{ slug }, { from }] = await Promise.all([params, searchParams]);
  const path = `/kitap/${slug}`;
  // Geldiği sayfa kitabın kendisiyse dönülecek ayrı bir yer yoktur.
  const cameFrom = safeReturnPath(from, path);
  const isDirect = cameFrom.split("?")[0] === path;
  const returnPath = isDirect ? path : cameFrom;
  const book = await findBook(slug, bookPagePath(slug, returnPath));
  if (!book) notFound();

  const { work, workId, authorId } = book;
  const session = await getSession();
  const [author, sale] = await Promise.all([findAuthor(work.author.id), getBookSale(work.slug)]);
  const authorPath = author ? withReturnPath(`/yazarlar/${author.id}`, path) : undefined;
  const otherWorks = author?.works.filter(({ slug: other }) => other !== slug && (isDiscoverable(other) || !isDiscoverable(slug))) ?? [];

  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Book",
            name: work.title,
            description: describe(work),
            url: absoluteUrl(path),
            inLanguage: work.language,
            genre: work.genre,
            image: work.coverUrl && absoluteUrl(work.coverUrl),
            numberOfPages: work.pageCount,
            datePublished: work.publishedAt,
            dateModified: work.updatedAt,
            author: { "@type": "Person", name: work.author.name },
            publisher: organization,
            isAccessibleForFree: !work.chapters.some(({ isPaid }) => isPaid),
            offers: sale && {
              "@type": "Offer",
              price: (sale.total / 100).toFixed(2),
              priceCurrency: "TRY",
              availability: "https://schema.org/InStock",
              url: absoluteUrl(path),
            },
          },
          breadcrumbs([{ name: work.title, path }]),
        ]}
      />

      <main id="icerik">
        <BookTopbar
          back={isDirect ? { href: "/eserler", label: "Bütün eserler" } : { href: returnPath, label: "Geldiğin sayfaya dön" }}
          deskPath={session?.userId === authorId ? `/yazmaya-devam/${workId}` : null}
        />
        <BookHero
          work={work}
          sale={sale}
          reading={<BookReading slug={slug} returnPath={returnPath} isForSale={sale?.canBuy ?? false} />}
          favorite={
            <>
              <BookFavorite workId={workId} title={work.title} />
              {session ? <BookRoleActions user={session.user} workId={workId} title={work.title} /> : null}
            </>
          }
          returnPath={returnPath}
          authorPath={authorPath}
        />

        <div className={styles.columns}>
          <div>
            <section aria-labelledby="tanitim-basligi">
              <header className={styles.heading}>
                <p className={styles.eyebrow}>Eser tanıtımı</p>
                <h2 id="tanitim-basligi">Arka kapak</h2>
              </header>
              <p className={work.description ? styles.synopsis : styles.noComments}>
                {work.description ?? "Yazar bu eser için henüz bir tanıtım yazısı eklemedi."}
              </p>
              <ul className={styles.tags} aria-label="Eser etiketleri">
                <li>{work.genre}</li>
              </ul>
            </section>

            <BookChapters work={work} returnPath={returnPath} isMember={session !== null} />

            <section aria-labelledby="yorumlar-basligi">
              <header className={styles.heading}>
                <p className={styles.eyebrow}>Okur görüşleri</p>
                <h2 id="yorumlar-basligi">Son yorumlar</h2>
                <span>{work.commentCount} yorum</span>
              </header>
              {work.comments.length > 0 ? (
                work.comments.map((comment) => (
                  <article key={comment.createdAt} className={styles.comment}>
                    <strong>{comment.author}</strong>
                    <time dateTime={comment.createdAt}>{shortDate(comment.createdAt)}</time>
                    <p>{comment.text}</p>
                  </article>
                ))
              ) : (
                <p className={styles.noComments}>Bu eser için henüz okur yorumu yok.</p>
              )}
            </section>
          </div>

          <BookAuthor author={work.author} returnPath={path} hasShowcase={author !== null} />
        </div>

        <MoreByAuthor works={otherWorks} returnPath={path} />
      </main>
    </div>
  );
}
