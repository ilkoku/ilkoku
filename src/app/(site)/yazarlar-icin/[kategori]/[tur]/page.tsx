import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EditorialNote } from "@/components/guides/EditorialNote";
import { GuideArticle } from "@/components/guides/GuideArticle";
import { IntentPanel } from "@/components/guides/IntentPanel";
import { GuideShell } from "@/components/guides/GuideShell";
import { RelatedGuides } from "@/components/guides/RelatedGuides";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { absoluteUrl, breadcrumbs, organization } from "@/lib/structured-data";
import { getGuide, getHub, guideImageUrl, guides, loadGuideContent } from "@/lib/writing-school";
import { editedText } from "@/server/content/texts";

type PageProps = { params: Promise<{ kategori: string; tur: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((guide) => ({ kategori: guide.hub, tur: guide.slug }));
}

/** Tür başka bir kategorinin adresiyle istenirse sayfa yoktur. */
async function loadGuide(params: PageProps["params"]) {
  const { kategori, tur } = await params;
  const guide = getGuide(tur);
  const hub = getHub(kategori);
  if (!hub || guide?.hub !== hub.slug) notFound();
  return { guide, hub, content: await editedText(`guide:${guide.slug}`, await loadGuideContent(guide.slug)) };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { guide, content } = await loadGuide(params);
  return pageMetadata({
    title: content.seoTitle,
    description: content.seoDescription,
    path: guide.href,
    indexed: guide.indexed,
  });
}

export default async function WritingGuidePage({ params }: PageProps) {
  const { guide, hub, content } = await loadGuide(params);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: content.summary,
      inLanguage: "tr-TR",
      mainEntityOfPage: absoluteUrl(guide.href),
      datePublished: content.publishedAt,
      dateModified: content.updatedAt,
      author: organization,
      publisher: organization,
      image: content.image && absoluteUrl(guideImageUrl(content.image)),
    },
    breadcrumbs([
      { name: "Yazarlar İçin", path: "/yazarlar-icin" },
      { name: hub.title, path: hub.href },
      { name: guide.title, path: guide.href },
    ]),
  ];

  return (
    <GuideShell hub={hub} activeGuide={guide.slug}>
      <JsonLd data={structuredData} />
      {content.intent ? <IntentPanel intent={content.intent} /> : null}
      <GuideArticle guide={guide} content={content} />
      <EditorialNote updatedAt={content.updatedAt} sources={content.sources} expertTopic={content.expertTopic} />
      <RelatedGuides hub={hub} content={content} />
    </GuideShell>
  );
}
