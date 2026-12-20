import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ReaderEducationPage } from "@/components/content/ReaderEducationPage";
import { getReaderEducationGuideRecord } from "@/lib/cms-reader-education";
import {
  READER_EDUCATION_CATEGORIES,
  getReaderEducationCategory,
  readerEducationPublicPath,
} from "@/lib/reader-education";
import { isSoftLaunchSearchExcludedPath } from "@/lib/soft-launch-search-policy";

export const revalidate = 300;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return READER_EDUCATION_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getReaderEducationCategory(slug);
  if (!category) {
    return { title: "Eğitim bulunamadı | İlkOku", robots: { index: false, follow: false } };
  }

  const canonical = `https://ilkoku.com${readerEducationPublicPath(category)}`;
  const noIndex = isSoftLaunchSearchExcludedPath(canonical);
  const socialImage = "https://ilkoku.com/og/ilkoku-social-selected-2026.webp";
  return {
    title: category.seoTitle,
    description: category.seoDescription,
    alternates: { canonical },
    robots: noIndex
      ? { index: false, follow: true }
      : {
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
      title: category.seoTitle,
      description: category.seoDescription,
      type: "article",
      locale: "tr_TR",
      url: canonical,
      images: [{ url: socialImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: category.seoTitle,
      description: category.seoDescription,
      images: [socialImage],
    },
  };
}

export default async function ReaderEducationRoute({ params }: PageProps) {
  const { slug } = await params;
  const category = getReaderEducationCategory(slug);
  if (!category) notFound();

  const guide = await getReaderEducationGuideRecord(category.slug);
  if (!guide) notFound();

  const canonical = `https://ilkoku.com${readerEducationPublicPath(category)}`;
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: guide.summary,
      inLanguage: "tr-TR",
      mainEntityOfPage: canonical,
      ...(guide.publishedAt ? { datePublished: guide.publishedAt.toISOString() } : {}),
      ...(guide.updatedAt ? { dateModified: guide.updatedAt.toISOString() } : {}),
      image: "https://ilkoku.com/og/ilkoku-social-selected-2026.webp",
      author: { "@type": "Organization", name: "İlkOku", url: "https://ilkoku.com/" },
      publisher: { "@type": "Organization", name: "İlkOku", url: "https://ilkoku.com/" },
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <ReaderEducationPage category={category} guide={guide} />
    </>
  );
}
