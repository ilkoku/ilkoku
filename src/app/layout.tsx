import type { Metadata } from "next";
import Script from "next/script";
import { PublicAnnouncementBanner } from "@/components/content/PublicAnnouncementBanner";
import { PublicCmsHydrator } from "@/components/content/PublicCmsHydrator";
import { PublicNavigationHistory } from "@/components/layout/PublicNavigationHistory";
import { SiteAnalyticsLoader } from "@/components/privacy/SiteAnalyticsLoader";
import { SiteInteractionAnalytics } from "@/components/privacy/SiteInteractionAnalytics";
import { SiteConsentBanner } from "@/components/privacy/SiteConsentBanner";
import {
  publicBrandDescription,
  publicBrandName,
  publicBrandPositioning,
  publicBrandSocialImage,
  publicBrandTitle,
} from "@/lib/public-brand";
import { siteContact, siteSocialUrls } from "@/lib/site-contact";
import "./globals.css";
import "./site-contact-links.css";

const baseUrl = "https://ilkoku.com";
const officialEntityUrls = [
  ...siteSocialUrls,
  "https://www.facebook.com/profile.php?id=61596595209136",
  "https://github.com/ilkoku",
];

const analyticsHeadBootstrap = `
(() => {
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    wait_for_update: 500
  });
})();
`

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: publicBrandTitle,
  description: publicBrandDescription,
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
    siteName: publicBrandName,
    title: publicBrandTitle,
    description: publicBrandDescription,
    images: [{ url: publicBrandSocialImage, alt: publicBrandTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: publicBrandTitle,
    description: publicBrandDescription,
    images: [publicBrandSocialImage],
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

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${baseUrl}/#organization`,
  name: publicBrandName,
  alternateName: "ilkoku.com",
  description: "İlkOku.com, dijital yazar platformudur.",
  url: baseUrl,
  email: siteContact.generalEmail,
  telephone: "+90 216 111 11 11",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kadıköy",
    addressRegion: "İstanbul",
    addressCountry: "TR",
  },
  sameAs: officialEntityUrls,
  logo: {
    "@type": "ImageObject",
    url: `${baseUrl}/icons/ilkoku-512.png`,
    width: 512,
    height: 512,
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "general inquiries",
      email: siteContact.generalEmail,
      availableLanguage: ["Turkish"],
    },
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: siteContact.supportEmail,
      availableLanguage: ["Turkish"],
    },
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${baseUrl}/#website`,
  name: publicBrandName,
  alternateName: "ilkoku.com",
  url: baseUrl,
  inLanguage: "tr-TR",
  description: publicBrandDescription,
  publisher: {
    "@id": `${baseUrl}/#organization`,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" data-scroll-behavior="smooth">
      <head>
        <meta
          {...{
            name: "impact-site-verification",
            value: "7861fc39-02be-4052-92cd-f2e8a06e7ea2",
          }}
        />
        <meta
          name="mitgo-verification"
          content="d6543479-6d21-4296-adab-845a368efdd2"
        />
      </head>
      <body>
        <Script
          id="ilkoku-gtm-early-bootstrap"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: analyticsHeadBootstrap }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c") }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema).replace(/</g, "\\u003c") }}
        />
        <PublicNavigationHistory />
        <PublicAnnouncementBanner />
        {children}
        <PublicCmsHydrator />
        <SiteAnalyticsLoader />
        <SiteInteractionAnalytics />
        <SiteConsentBanner />
      </body>
    </html>
  );
}
