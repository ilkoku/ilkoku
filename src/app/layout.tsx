import type { Metadata } from "next";
import { Figtree, Gelasio } from "next/font/google";
import { draftMode } from "next/headers";

import { Flash } from "@/components/layout/Flash";
import { NoticeBanner } from "@/components/layout/NoticeBanner";
import { PreviewBar } from "@/components/layout/PreviewBar";
import { VisitorPrivacy } from "@/components/privacy/VisitorPrivacy";
import { brand, siteUrl } from "@/lib/brand";
import { siteText } from "@/server/content/texts";
import "./globals.css";

// Georgia bulunmayan cihazlarda (Android, Linux) aynı ölçülerdeki karşılığı.
const gelasio = Gelasio({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  variable: "--font-gelasio",
  display: "swap",
  preload: false,
});

/** Ana sayfa, üst çubuk ve alt bilgi. */
const figtree = Figtree({ subsets: ["latin", "latin-ext"], variable: "--font-figtree", display: "swap" });

const isNoIndex = process.env.NEXT_PUBLIC_NOINDEX === "1";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: brand.title,
  description: brand.description,
  robots: isNoIndex
    ? { index: false, follow: false, noarchive: true }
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
    type: "website",
    locale: "tr_TR",
    siteName: brand.name,
    title: brand.title,
    description: brand.description,
    images: [{ url: brand.socialImage, width: 1200, height: 630, type: "image/webp", alt: brand.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: brand.title,
    description: brand.description,
    images: [brand.socialImage],
  },
  icons: {
    icon: [
      { url: "/icons/ilkoku-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/ilkoku-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/ilkoku-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/ilkoku-180.png", sizes: "180x180", type: "image/png" }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" data-scroll-behavior="smooth" className={`${figtree.variable} ${gelasio.variable}`}>
      <body>
        {/* Ekranın altında durur ama klavyeyle ilk ona varılır. */}
        <VisitorPrivacy texts={await siteText("consent")} />
        {(await draftMode()).isEnabled ? <PreviewBar /> : null}
        <NoticeBanner />
        {children}
        <Flash />
      </body>
    </html>
  );
}
