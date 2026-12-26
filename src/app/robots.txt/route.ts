import { siteUrl } from "@/lib/brand";

export const dynamic = "force-static";

const privatePaths = [
  "/admin/",
  "/sistem-yonetimi/",
  "/harita/",
  "/hukuk/",
  "/icerik/",
  "/hesabim/",
  "/editor/",
  "/yayinevi/",
  "/yazar/",
  "/oku/",
];

const closedSite = ["User-agent: *", "Disallow: /"];

/** `Content-Signal`: içerik aramada gösterilebilir, yapay zekâ eğitiminde kullanılamaz. */
const openSite = [
  "User-agent: *",
  "Allow: /",
  ...privatePaths.map((path) => `Disallow: ${path}`),
  "Content-Signal: search=yes, ai-train=no",
  "",
  `Sitemap: ${siteUrl}/sitemap.xml`,
];

export function GET() {
  const lines = process.env.NEXT_PUBLIC_NOINDEX === "1" ? closedSite : openSite;
  return new Response(`${lines.join("\n")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
