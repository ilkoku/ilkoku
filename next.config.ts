import type { NextConfig } from "next";

import { brand } from "./src/lib/brand";

const isNoIndex = process.env.NEXT_PUBLIC_NOINDEX === "1";

const isDevelopment = process.env.NODE_ENV === "development";

const movedBookIndexPages = {
  "yeni-girisler": "cok-satanlara-yeni-girenler",
  yukselenler: "cok-satanlarda-yukselenler",
  "her-yerde-satanlar": "birden-fazla-listede-cok-satanlar",
  "uzun-satanlar": "uzun-suredir-cok-satanlar",
  "turkiye/karsilastirma": "turkiye",
};

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Content-Security-Policy",
    // Yerelde https olmadığı için yükseltme yalnız yayında istenir.
    value: isDevelopment ? "frame-ancestors 'self'" : "frame-ancestors 'self'; upgrade-insecure-requests",
  },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    qualities: [45, 60, 75],
  },
  experimental: {
    // Hostinger exposes many CPUs but limits process/thread creation.
    cpus: 2,
    // Yayınevinin yüklediği bir belge en fazla 8 MB'tır; görseller ve bölüm metinleri daha küçüktür.
    serverActions: { bodySizeLimit: "9mb" },
  },
  async headers() {
    const rules = [
      {
        source: "/:path*",
        headers: isNoIndex
          ? [...securityHeaders, { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }]
          : securityHeaders,
      },
    ];

    return rules;
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.ilkoku.com" }],
        destination: "https://ilkoku.com/:path*",
        permanent: true,
      },
      // Kitap Endeksi sayfalarının önceki adresleri.
      ...Object.entries(movedBookIndexPages).map(([from, to]) => ({
        source: `/en-cok-satanlar/${from}`,
        destination: `/en-cok-satanlar/${to}`,
        permanent: true,
      })),
      // Daha önce paylaşılmış bağlantıların önizleme görselleri.
      ...["/opengraph-image", "/eserler/twitter-image", "/og/ilkoku-social-selected-2026.webp"].map((source) => ({
        source,
        destination: brand.socialImage,
        permanent: true,
      })),
      { source: "/landing/ilkoku-hero-user-final.webp", destination: "/landing/ilkoku-hero.webp", permanent: true },
      {
        source: "/trust-pages/for-publishers-w:size(\\d+)-q60-v1.webp",
        destination: "/trust-pages/for-publishers.webp",
        permanent: true,
      },
      { source: "/cikis", destination: "/", permanent: false },
      { source: "/profilim", destination: "/hesabim", permanent: true },
      {
        // Eski rehberler Nasıl Çalışır sayfasında birleşti.
        source: "/rehber/:slug*",
        destination: "/nasil-calisir",
        permanent: true,
      },
      {
        source: "/giri%C5%9F",
        destination: "/giris",
        permanent: true,
      },
      {
        source: "/admin/:path*",
        destination: "/sistem-yonetimi/:path*",
        permanent: true,
      },
      // Sözleşme sayfaları Hukuk yönetimi altında toplandı.
      { source: "/sozlesme", destination: "/hukuk", permanent: true },
      { source: "/sozlesme/hukuk-inceleme", destination: "/hukuk/sablonlar/hukuk-paketi", permanent: true },
      { source: "/sozlesme/:page(taslaklar|inceleme)", destination: "/hukuk/sablonlar/:page", permanent: true },
      { source: "/sozlesme/sablonlar/:path*", destination: "/hukuk/sablonlar/:path*", permanent: true },
      { source: "/sozlesme/:path*", destination: "/hukuk/sozlesmeler/:path*", permanent: true },
      {
        source: "/editor-paneli",
        destination: "/editor/kesfet",
        permanent: true,
      },
      {
        source: "/turler/edeb-roman",
        destination: "/turler/roman",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
