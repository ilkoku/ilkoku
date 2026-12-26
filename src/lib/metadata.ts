import type { Metadata } from "next";

import { brand } from "@/lib/brand";

const isTestSite = process.env.NEXT_PUBLIC_NOINDEX === "1";

type PageMetadata = {
  title: string;
  description: string;
  path: string;
  /** false: sayfa açık kalır, arama motoru dizinine girmez. */
  indexed?: boolean;
  image?: { url: string; alt: string };
};

/** Açık sayfaların başlık, açıklama, canonical ve sosyal paylaşım bilgisini tek yerden üretir. */
export function pageMetadata({ title, description, path, indexed = true, image }: PageMetadata): Metadata {
  const socialImage = image ?? { url: brand.socialImage, width: 1200, height: 630, alt: title };

  return {
    title,
    description,
    alternates: { canonical: path },
    ...(indexed || isTestSite ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: "website",
      locale: "tr_TR",
      siteName: brand.name,
      title,
      description,
      url: path,
      images: [socialImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [socialImage.url] },
  };
}
