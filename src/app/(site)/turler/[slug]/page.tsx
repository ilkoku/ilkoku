import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HubSection, HubShell } from "@/components/catalog/HubShell";
import { Pagination } from "@/components/catalog/Pagination";
import { WorkCards } from "@/components/catalog/WorkCards";
import { JsonLd } from "@/components/seo/JsonLd";
import { getGenre, getWorks } from "@/server/catalog/listing";
import { pageParam, type SearchParams } from "@/lib/catalog/query";
import { collectionPage } from "@/lib/catalog/structured-data";
import { pageMetadata } from "@/lib/metadata";
import { safeReturnPath } from "@/lib/return-path";
import { breadcrumbs } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const genre = await getGenre(slug);
  if (!genre) return { title: "Tür bulunamadı | İlkOku", robots: { index: false, follow: false } };

  return pageMetadata({
    title: `${genre.label} Eserleri | İlkOku`,
    description: `İlkOku’da ${genre.label} türündeki keşfe açık Türkçe eserleri incele. Yazar profillerine, kitapların bölüm sayılarına ve eser pasaportlarına ulaş.`,
    path: `/turler/${genre.slug}`,
    indexed: pageParam(query.sayfa) === 1,
  });
}

export default async function GenrePage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const genre = await getGenre(slug);
  if (!genre) notFound();

  const path = `/turler/${genre.slug}`;
  const returnTo = safeReturnPath(query.from, "/turler");
  const { works, total, page, pageCount } = await getWorks(
    { genre: genre.label, sort: "newest" },
    pageParam(query.sayfa),
  );

  const hrefFor = (number: number) => {
    const next = new URLSearchParams();
    if (number > 1) next.set("sayfa", String(number));
    if (returnTo !== "/turler") next.set("from", returnTo);
    return next.size > 0 ? `${path}?${next}` : path;
  };

  return (
    <HubShell
      path="/turler"
      eyebrow="TÜR KÜTÜPHANESİ"
      title={`${genre.label} eserleri`}
      description={`${genre.label} türünde okuyabileceğin eserler.`}
      back={{ href: returnTo, label: "← Geldiğin sayfaya dön" }}
    >
      <JsonLd
        data={[
          collectionPage({ name: `${genre.label} eserleri`, path }, works),
          breadcrumbs([{ name: "Türler", path: "/turler" }, { name: genre.label, path }]),
        ]}
      />

      <HubSection title={`${genre.label} seçkisi`} count={`${total} eser`}>
        <WorkCards
          works={works}
          returnPath={page > 1 ? `${path}?sayfa=${page}` : path}
          dateLabel="Yayımlandı"
        />
        <Pagination label="Tür eser sayfaları" page={page} pageCount={pageCount} hrefFor={hrefFor} />
      </HubSection>
    </HubShell>
  );
}
