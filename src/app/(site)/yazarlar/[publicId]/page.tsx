import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HubSection, HubShell } from "@/components/catalog/HubShell";
import { WorkCards } from "@/components/catalog/WorkCards";
import { AuthorFavorite } from "@/components/reader/AuthorFavorite";
import { JsonLd } from "@/components/seo/JsonLd";
import site from "@/components/ui/site.module.css";
import type { SearchParams } from "@/lib/catalog/query";
import { pageMetadata } from "@/lib/metadata";
import { safeReturnPath } from "@/lib/return-path";
import { absoluteUrl, breadcrumbs } from "@/lib/structured-data";
import { findAuthor, getAuthorBio } from "@/server/catalog/listing";

type Props = { params: Promise<{ publicId: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await findAuthor((await params).publicId);
  if (!author) return { title: "Yazar bulunamadı | İlkOku", robots: { index: false, follow: false } };

  return pageMetadata({
    title: `${author.name} — Eserleri | İlkOku`,
    description: `İlkOku’da ${author.name} tarafından yayımlanan ${author.works.length} Türkçe eseri keşfet. Bu yazarın kitap türlerini, bölüm sayılarını ve eser pasaportlarını incele.`,
    path: `/yazarlar/${author.id}`,
  });
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const [{ publicId }, { from }] = await Promise.all([params, searchParams]);
  const author = await findAuthor(publicId);
  if (!author) notFound();

  const path = `/yazarlar/${author.id}`;
  const bio = await getAuthorBio(author.id);

  return (
    <HubShell
      path="/yazarlar"
      eyebrow="YAZAR VİTRİNİ"
      title={author.name}
      description={bio ?? "Yazar henüz kendini tanıtan bir yazı eklemedi."}
      actions={<AuthorFavorite authorId={author.id} name={author.name} className={site.secondary} />}
      back={{ href: safeReturnPath(from, "/yazarlar"), label: "← Geldiğin sayfaya dön" }}
    >
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            name: `${author.name} — İlkOku yazar vitrini`,
            url: absoluteUrl(path),
            inLanguage: "tr-TR",
            mainEntity: { "@type": "Person", name: author.name, url: absoluteUrl(path) },
          },
          breadcrumbs([{ name: "Yazarlar", path: "/yazarlar" }, { name: author.name, path }]),
        ]}
      />

      <HubSection title="Yayındaki eserleri" count={`${author.works.length} eser`}>
        <WorkCards works={author.works} returnPath={path} showAuthor={false} showCover />
      </HubSection>
    </HubShell>
  );
}
