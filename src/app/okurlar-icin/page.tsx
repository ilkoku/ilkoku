import type { Metadata } from "next";
import Link from "next/link";

import { PublicPageTemplate } from "@/components/layout/PublicPageTemplate";
import {
  READER_EDUCATION_CATEGORIES,
  readerEducationPublicPath,
} from "@/lib/reader-education";
import { isSoftLaunchSearchExcludedPath } from "@/lib/soft-launch-search-policy";

const baseUrl = "https://ilkoku.com";
const canonical = "/okurlar-icin";
const title = "Okurlar İçin | Okurluk Okulu | İlkOku";
const description =
  "Okuma alışkanlığından aktif ve eleştirel okumaya, edebi çözümlemeden yorum yazmaya uzanan İlkOku Okurluk Okulu eğitimlerini keşfedin.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: canonical,
    title,
    description,
    images: [{ url: "/og/ilkoku-social-selected-2026.webp", alt: "İlkOku Okurluk Okulu" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og/ilkoku-social-selected-2026.webp"],
  },
};

const priorityReaderCategories = READER_EDUCATION_CATEGORIES.filter(
  (category) => !isSoftLaunchSearchExcludedPath(readerEducationPublicPath(category)),
);

const pageSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "İlkOku Okurluk Okulu",
  description,
  inLanguage: "tr-TR",
  url: `${baseUrl}${canonical}`,
  isPartOf: { "@type": "WebSite", name: "İlkOku", url: `${baseUrl}/` },
  mainEntity: {
    "@type": "ItemList",
    name: "Öncelikli Okurluk Okulu eğitimleri",
    itemListElement: priorityReaderCategories.map((category, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: category.title,
      url: `${baseUrl}${readerEducationPublicPath(category)}`,
    })),
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "İlkOku",
      item: `${baseUrl}/`,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Okurlar İçin",
      item: `${baseUrl}${canonical}`,
    },
  ],
};

export default function ReadersHomePage() {
  return (
    <PublicPageTemplate>
      <main className="bg-[#f8f6f0] px-4 py-10 text-[#211746] sm:px-6 lg:py-14">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([pageSchema, breadcrumbSchema]).replace(/</g, "\\u003c"),
          }}
        />

        <div className="mx-auto max-w-6xl">
          <header className="overflow-hidden rounded-[2.5rem] bg-[#17122f] px-7 py-10 text-white shadow-[0_24px_70px_rgba(23,18,47,0.22)] sm:px-10 sm:py-14 lg:px-12 lg:py-16">
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#b7a8ff]">
              İlkOku · Okurluk Okulu
            </span>
            <h1 className="mt-5 max-w-4xl font-serif text-5xl font-semibold tracking-[-0.05em] sm:text-6xl lg:text-7xl">
              Okumayı alışkanlıktan bilinçli bir pratiğe taşı.
            </h1>
            <p className="mt-6 max-w-3xl text-xl font-semibold leading-9 text-[#f2eefc] sm:text-2xl sm:leading-10">
              Eser seçmeyi, metinle çalışmayı, anlatıyı çözümlemeyi ve okur görüşünü gerekçeli biçimde ifade etmeyi adım adım öğren.
            </p>
            <p className="mt-7 max-w-3xl text-base leading-8 text-[#d8d2e8]">
              Okurluk Okulu; okumaya başlamaktan eleştirel okumaya, türleri anlamaktan yorum ve eleştiri yazmaya uzanan birbirini tamamlayan eğitimlerden oluşur.
            </p>
          </header>

          <section className="mt-8" aria-labelledby="okurluk-egitimleri">
            <div className="max-w-3xl">
              <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#6b52c7]">
                Eğitim yolu
              </span>
              <h2
                id="okurluk-egitimleri"
                className="mt-3 font-serif text-3xl font-semibold tracking-[-0.035em] sm:text-4xl"
              >
                Okurluk Okulu eğitimleri
              </h2>
              <p className="mt-4 text-base leading-8 text-[#625b6d]">
                İlk eğitimden başlayabilir veya geliştirmek istediğin okuma becerisine doğrudan geçebilirsin.
              </p>
            </div>

            <div className="mt-7 grid gap-4 md:grid-cols-2">
              {READER_EDUCATION_CATEGORIES.map((category) => (
                <Link
                  className="group rounded-[1.7rem] border border-black/[0.07] bg-white p-6 shadow-[0_12px_40px_rgba(34,23,70,0.05)] transition hover:-translate-y-0.5 hover:border-[#6b52c7]/25 hover:shadow-[0_18px_48px_rgba(34,23,70,0.08)]"
                  href={readerEducationPublicPath(category)}
                  key={category.slug}
                >
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#efeaff] text-sm font-black text-[#5b35dd]">
                      {category.number}
                    </span>
                    <div>
                      <h3 className="text-xl font-extrabold tracking-[-0.025em] text-[#211746]">
                        {category.title}
                      </h3>
                      <p className="mt-2 text-sm leading-7 text-[#625b6d]">
                        {category.shortDescription}
                      </p>
                      <span className="mt-4 inline-flex text-sm font-extrabold text-[#5b35dd]">
                        Eğitime geç <span aria-hidden="true" className="ml-1">→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="mt-8 rounded-[2.2rem] border border-black/[0.07] bg-white px-7 py-9 shadow-[0_14px_44px_rgba(34,23,70,0.05)] sm:px-10 sm:py-11" aria-labelledby="okur-ihtiyacini-belirle">
            <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#6b52c7]">Hangi eğitimden başlamalı?</span>
            <h2 id="okur-ihtiyacini-belirle" className="mt-3 max-w-3xl font-serif text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Okuma ihtiyacını belirle, sonra doğru çalışmayı seç.
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-8 text-[#625b6d]">
              Okurluk Okulu’nda tek bir doğru başlangıç yok. Yeni bir okuma düzeni kurmak, okuduğunu daha iyi hatırlamak ve metin üzerine gerekçeli yorum yazmak farklı becerilerdir. Önce en çok zorlandığın anı seç; bir eğitimin çıktısını denedikten sonra diğerine geç.
            </p>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              <article className="rounded-[1.5rem] bg-[#f7f4ee] p-5">
                <h3 className="text-lg font-extrabold text-[#211746]">Kitaplara başlayıp yarım bırakıyorum.</h3>
                <p className="mt-3 text-sm leading-7 text-[#665f70]">Okumaya Başlama ile hedefini, zamanını ve eser seçme ölçütünü belirle. İlk haftanın sonunda kaç sayfa bitirdiğini değil, hangi koşulda okumaya devam edebildiğini not et.</p>
              </article>
              <article className="rounded-[1.5rem] bg-[#f7f4ee] p-5">
                <h3 className="text-lg font-extrabold text-[#211746]">Okuyorum ama ayrıntıları unutuyorum.</h3>
                <p className="mt-3 text-sm leading-7 text-[#665f70]">Aktif Okuma eğitiminde her bölümden sonra bir olay, bir soru ve bir dikkat çekici ayrıntı yaz. Notlarını metnin yerine geçecek uzun özetler hâline getirme.</p>
              </article>
              <article className="rounded-[1.5rem] bg-[#f7f4ee] p-5">
                <h3 className="text-lg font-extrabold text-[#211746]">Beğendim diyorum, nedenini açıklayamıyorum.</h3>
                <p className="mt-3 text-sm leading-7 text-[#665f70]">Edebi Okuma ile anlatıcıyı, temayı ve tekrarları araştır. Bir yorumunu destekleyen iki somut metin ayrıntısı bul; görüşünle metnin söylediğini birbirinden ayır.</p>
              </article>
            </div>
            <div className="mt-6 rounded-[1.5rem] border border-[#6b52c7]/15 bg-[#efebff] px-6 py-6">
              <h3 className="text-lg font-extrabold text-[#211746]">Örnek: On beş dakikalık okuma kararı</h3>
              <p className="mt-3 text-sm leading-7 text-[#625b6d]">Yalnızca akşamları on beş dakikan olduğunu düşün. Uzun bir kitaba hemen söz vermek yerine iki eserin ilk sayfalarına bak; hangisinin dili şu anki dikkatine uyuyor, hangisi merakını canlı tutuyor? Birini seç, üç akşam dene ve her okuma sonunda tek cümle yaz: Bugün hangi soru aklımda kaldı? Sonunda bu eseri okumaya devam edip etmeyeceğine ve okuma zamanını sürdürüp sürdürmeyeceğine bu küçük kayıtlara bakarak karar ver.</p>
            </div>
          </section>

          <section className="mt-8 rounded-[2.2rem] border border-[#6b52c7]/10 bg-[#efebff] px-7 py-8 sm:px-10 sm:py-10">
            <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#5b35dd]">
              İlk adım
            </span>
            <h2 className="mt-3 max-w-3xl font-serif text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Nereden başlayacağını bilmiyorsan Okumaya Başlama eğitiminden başla.
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-8 text-[#5f5869]">
              Okuma amacını, eser seçimini ve sürdürülebilir okuma düzenini kurduktan sonra diğer eğitimlere geçmek daha kolaydır.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                className="inline-flex rounded-full bg-[#211746] px-5 py-3 text-sm font-extrabold !text-white"
                href="/okurlar-icin/okumaya-baslama"
              >
                Okumaya Başlama →
              </Link>
              <Link
                className="inline-flex rounded-full border border-[#6b52c7]/20 bg-white px-5 py-3 text-sm font-extrabold text-[#5b35dd]"
                href="/kayit?rol=reader"
              >
                Okuyucu Ol
              </Link>
            </div>
          </section>
        </div>
      </main>
    </PublicPageTemplate>
  );
}
