import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EditorialNote } from "@/components/guides/EditorialNote";
import { GuideShell } from "@/components/guides/GuideShell";
import { HubArticle } from "@/components/guides/HubArticle";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { absoluteUrl, breadcrumbs, website } from "@/lib/structured-data";
import { getGuidesByHub, getHub, hubs } from "@/lib/writing-school";
import { editedText } from "@/server/content/texts";

type PageProps = { params: Promise<{ kategori: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return hubs.map((hub) => ({ kategori: hub.slug }));
}

async function loadHub(params: PageProps["params"]) {
  const hub = getHub((await params).kategori);
  if (!hub) notFound();
  return editedText(`hub:${hub.slug}`, hub);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const hub = await loadHub(params);
  return pageMetadata({ title: hub.seoTitle, description: hub.seoDescription, path: hub.href });
}

export default async function WritingHubPage({ params }: PageProps) {
  const hub = await loadHub(params);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${hub.title} Yazarlığı ve Eğitimleri`,
      description: hub.promise,
      inLanguage: "tr-TR",
      url: absoluteUrl(hub.href),
      isPartOf: website,
      mainEntity: {
        "@type": "ItemList",
        name: `${hub.title} için öncelikli yazarlık rehberleri`,
        itemListElement: getGuidesByHub(hub.slug)
          .filter((guide) => guide.indexed)
          .map((guide, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: `${guide.label} yazarlık rehberi`,
            url: absoluteUrl(guide.href),
          })),
      },
    },
    breadcrumbs([
      { name: "Yazarlar İçin", path: "/yazarlar-icin" },
      { name: hub.title, path: hub.href },
    ]),
  ];

  return (
    <GuideShell hub={hub}>
      <JsonLd data={structuredData} />
      <HubArticle hub={hub} />
      <EditorialNote expertTopic={hub.slug === "bilgilendirici"} />
    </GuideShell>
  );
}
