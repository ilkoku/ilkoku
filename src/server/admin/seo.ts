import "server-only";

import { parse } from "node-html-parser";

import { siteUrl } from "@/lib/brand";
import type { LinkCheck, Problem, SeoPage } from "@/lib/admin/seo";
import { appUrl } from "@/server/mail/letter";

/** Bu sınırlardan uzun metin arama sonucunda kesilir. */
const limits = { title: 65, description: 170, shortDescription: 50 };

const isNoindexSite = process.env.NEXT_PUBLIC_NOINDEX === "1";

/** Sayfayı, giriş yapmamış bir ziyaretçinin gördüğü haliyle ister. */
const open = (path: string) =>
  fetch(new URL(path, appUrl), {
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(20_000),
    headers: { "User-Agent": "IlkOku-SEO-Denetimi" },
  });

/** Bağlantının sitedeki adresi; başka siteye ya da dosyaya giden bağlantıda boş. */
function toSitePath(href: string, base: string) {
  if (!URL.canParse(href, base)) return null;
  const { origin, pathname } = new URL(href, base);
  return [new URL(appUrl).origin, new URL(siteUrl).origin].includes(origin) ? pathname : null;
}

/** JSON-LD parçalarındaki türler; okunamayan parça `null` döner. */
function readDataTypes(source: string): string[] | null {
  try {
    const data: unknown = JSON.parse(source);
    const roots = Array.isArray(data) ? data : [data];
    return roots
      .flatMap((root) => (Array.isArray(root?.["@graph"]) ? root["@graph"] : [root]))
      .flatMap((node) => node?.["@type"] ?? []);
  } catch {
    return null;
  }
}

function readPage(path: string, status: number, html: string): SeoPage {
  const document = parse(html);
  const meta = (name: string) => document.querySelector(`meta[name="${name}"]`)?.getAttribute("content")?.trim() ?? "";
  const title = document.querySelector("title")?.text.trim() ?? "";
  const description = meta("description");
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "";
  const headings = document.querySelectorAll("h1").map(({ text }) => text.replace(/\s+/g, " ").trim());
  const images = document.querySelectorAll("img");
  const withoutAlt = images.filter((image) => !image.hasAttribute("alt")).length;
  const data = document.querySelectorAll('script[type="application/ld+json"]').map(({ rawText }) => readDataTypes(rawText));
  const links = document
    .querySelectorAll("a[href]")
    .flatMap((link) => toSitePath(link.getAttribute("href") ?? "", new URL(path, appUrl).href) ?? []);

  const found: (Problem | false)[] = [
    status !== 200 && { code: "status", detail: String(status) },
    // Deneme sitesinin tamamı bilerek kapalıdır; her sayfada yinelenmez.
    !isNoindexSite && /noindex/i.test(meta("robots")) && { code: "noindex" },
    !title && { code: "noTitle" },
    title.length > limits.title && { code: "longTitle", detail: `${title.length} karakter` },
    !description && { code: "noDescription" },
    description.length > limits.description && { code: "longDescription", detail: `${description.length} karakter` },
    description !== "" &&
      description.length < limits.shortDescription && { code: "shortDescription", detail: `${description.length} karakter` },
    !canonical && { code: "noCanonical" },
    canonical !== "" && toSitePath(canonical, siteUrl) !== path && { code: "otherCanonical", detail: canonical },
    headings.length !== 1 && { code: "headings", detail: `${headings.length} ana başlık` },
    withoutAlt > 0 && { code: "imagesWithoutAlt", detail: `${withoutAlt} görsel` },
    data.includes(null) && { code: "brokenData" },
  ];

  return {
    path,
    status,
    title,
    description,
    canonical,
    headings,
    imageCount: images.length,
    dataTypes: [...new Set(data.flatMap((types) => types ?? []))],
    links: [...new Set(links)],
    problems: found.filter((problem) => problem !== false),
  };
}

export async function inspectPage(path: string): Promise<SeoPage> {
  try {
    const response = await open(path);
    return readPage(path, response.status, await response.text());
  } catch {
    const empty = { title: "", description: "", canonical: "", headings: [], imageCount: 0, dataTypes: [], links: [] };
    return { path, status: null, ...empty, problems: [{ code: "unreachable" }] };
  }
}

export async function checkLink(path: string): Promise<LinkCheck> {
  try {
    const response = await open(path);
    await response.body?.cancel();
    return { path, status: response.status };
  } catch {
    return { path, status: null };
  }
}
