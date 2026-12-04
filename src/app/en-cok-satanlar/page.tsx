import type { Metadata } from "next";
import { BookIndexOverviewView } from "@/features/book-index/public/BookIndexPublicView";
import { getBookIndexSoftLaunchPageContext } from "@/lib/book-index/public-access";
import { getBookIndexLastObservedAt } from "@/lib/book-index/seo";
import { createPublicPageMetadata } from "@/lib/public-page-metadata";

const baseUrl = "https://ilkoku.com";
const canonical = "/en-cok-satanlar";
function pageTitle() {
  return `Kitap Endeksi: Türkiye, Dünya ve Trendler ${new Date().getFullYear()} | İlkOku`;
}

const description =
  "Türkiye ve dünyadaki kitap listelerini, yeni çıkanları ve trend analizlerini tek merkezden keşfedin. İlkOku, kaynakların yayımladığı liste konumlarını gösterir; toplam satış adedi veya pazar payı üretmez.";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const context = await getBookIndexSoftLaunchPageContext(100);

  return createPublicPageMetadata({
    title: pageTitle(),
    description,
    canonical,
    image: "/en-cok-satanlar/opengraph-image",
    noIndex: context.model.turkey.availability !== "available",
  });
}

export default async function BestsellersPage() {
  const context = await getBookIndexSoftLaunchPageContext(100);
  const searchIndexable = context.model.turkey.availability === "available";
  const lastObservedAt = getBookIndexLastObservedAt(context.model);
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `İlkOku Kitap Endeksi: Türkiye, Dünya ve Trendler ${new Date().getFullYear()}`,
      description,
      url: `${baseUrl}${canonical}`,
      inLanguage: "tr-TR",
      image: `${baseUrl}/en-cok-satanlar/opengraph-image`,
      ...(lastObservedAt ? { dateModified: lastObservedAt.toISOString() } : {}),
      mainEntity: {
        "@id": `${baseUrl}${canonical}#views`,
      },
      isPartOf: {
        "@type": "WebSite",
        name: "İlkOku",
        url: baseUrl,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${baseUrl}${canonical}#views`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Türkiye Çok Satan Listeleri",
          item: `${baseUrl}/en-cok-satanlar/turkiye`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Yeni Çıkanlar",
          item: `${baseUrl}/yeni-cikanlar`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "Dünya Çok Satan Listeleri",
          item: `${baseUrl}/en-cok-satanlar/dunya`,
        },
        {
          "@type": "ListItem",
          position: 4,
          name: "Çok Satanlara Yeni Girenler",
          item: `${baseUrl}/en-cok-satanlar/cok-satanlara-yeni-girenler`,
        },
        {
          "@type": "ListItem",
          position: 5,
          name: "Çok Satanlarda Yükselenler",
          item: `${baseUrl}/en-cok-satanlar/cok-satanlarda-yukselenler`,
        },
        {
          "@type": "ListItem",
          position: 6,
          name: "Birden Fazla Listede Çok Satanlar",
          item: `${baseUrl}/en-cok-satanlar/birden-fazla-listede-cok-satanlar`,
        },
        {
          "@type": "ListItem",
          position: 7,
          name: "Uzun Süredir Çok Satanlar",
          item: `${baseUrl}/en-cok-satanlar/uzun-suredir-cok-satanlar`,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Ana Sayfa",
          item: `${baseUrl}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Kitap Endeksi",
          item: `${baseUrl}${canonical}`,
        },
      ],
    },
  ];

  return (
    <>
      {searchIndexable ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}
      <BookIndexOverviewView model={context.model} />
    </>
  );
}
