import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = (relativePath) => readFileSync(join(ROOT, relativePath), "utf8");

function assertContains(text, fragment, label) {
  assert.ok(text.includes(fragment), `${label} must contain ${JSON.stringify(fragment)}`);
}

function assertNotContains(text, fragment, label) {
  assert.equal(text.includes(fragment), false, `${label} must not contain ${JSON.stringify(fragment)}`);
}

test("TR homepage publishes CMS body content in first server HTML", () => {
  const page = source("src/app/page.tsx");
  const experience = source("src/features/homepage/HomepageExperience.tsx");
  const history = source("src/features/homepage/history-670.tsx");
  const nextConfig = source("next.config.ts");
  const store = source("src/lib/cms-homepage-store.ts");
  const hydrator = source("src/components/content/PublicCmsHydrator.tsx");

  assertContains(store, 'cmsLocaleNamespace("homepage", locale)', "canonical homepage namespace");
  assertContains(store, "status = 'published'", "published-only homepage read");
  assertContains(store, 'state: "corrupt"', "malformed homepage fail-safe state");
  assertContains(store, 'state: "unavailable"', "unavailable homepage fail-safe state");

  assertContains(page, 'import HomepageExperience from "@/features/homepage/HomepageExperience"', "live homepage experience boundary");
  assertNotContains(page, "onizleme/ana-sayfa-yeni", "live homepage must not import the preview namespace");
  assertContains(history, "/api/site-assets/homepage-history/", "canonical homepage history asset route");
  assertNotContains(history, "/onizleme/ana-sayfa-yeni/history-art/", "legacy preview history asset route");
  assertContains(nextConfig, 'source: "/onizleme/ana-sayfa-yeni"', "legacy homepage preview redirect");
  assertContains(nextConfig, 'destination: "/"', "legacy homepage preview redirect target");
  assertNotContains(experience, "export const metadata", "shared homepage experience must stay route-metadata neutral");
  assertNotContains(experience, "export const dynamic", "shared homepage experience must stay route-config neutral");
  assertContains(experience, 'getPublishedHomepageState("tr")', "TR published homepage server read");
  assertContains(experience, 'homepageState.state === "valid"', "TR safe fallback boundary");
  assertContains(experience, "hero?.title", "hero title server source");
  assertContains(experience, "roleSection?.title", "role section server source");
  assertContains(experience, "passport?.title", "passport server source");
  assertContains(experience, "why?.[`stat${index + 1}Value`]", "why statistics server source");
  assertContains(experience, "footer?.slogan", "footer slogan server source");
  assertContains(experience, "safeCmsInternalHref(hero?.primaryCtaHref)", "hero CTA safe server href");
  assertContains(experience, "safeCmsInternalHref(passport?.ctaHref)", "passport CTA safe server href");

  assertNotContains(hydrator, 'fetch("/api/site-content/homepage"', "obsolete client homepage text fetch");
  assertNotContains(hydrator, "function applyHomepage", "obsolete homepage DOM mutation");
});

test("TR homepage exposes canonical, conditional language alternates and social image metadata", () => {
  const page = source("src/app/page.tsx");

  assertContains(page, "export async function generateMetadata", "dynamic homepage metadata");
  assertContains(page, 'isCmsLocaleEnabled("en")', "EN alternate follows public locale state");
  assertContains(page, 'canonical: "https://ilkoku.com/"', "TR canonical");
  assertContains(page, '"tr-TR": "https://ilkoku.com/"', "TR hreflang");
  assertContains(page, 'en: "https://ilkoku.com/en"', "conditional EN hreflang target");
  assertContains(page, '"x-default": "https://ilkoku.com/"', "x-default alternate");
  assertContains(page, "index: true,", "explicit live homepage index");
  assertContains(page, "follow: true,", "explicit live homepage follow");
  assertContains(page, "url: homeSocialImage", "Open Graph image");
  assertContains(page, "images: [homeSocialImage]", "Twitter image");
});


test("site identity structured data uses a real alternate site name", () => {
  const layout = source("src/app/layout.tsx");

  assertContains(layout, 'alternateName: "ilkoku.com"', "domain fallback alternate site name");
  assertContains(
    layout,
    'description: "İlkOku.com, dijital yazar platformudur."',
    "concise organization description",
  );
  assertNotContains(layout, "alternateName: publicBrandPositioning", "positioning must not masquerade as an alternate name");
});


test("below-fold affiliate creative stays lazy-loaded", () => {
  const banner = source("src/features/homepage/MagzterAffiliateBanner.tsx");

  assertContains(banner, 'loading="lazy"', "affiliate creative lazy loading");
});


test("homepage and history share the same request-local published row snapshot", () => {
  const store = source("src/lib/cms-homepage-store.ts");
  const history = source("src/features/homepage/history-670.tsx");
  assertContains(store, 'import { cache } from "react"', "React request-scoped cache");
  assertContains(store, "export const getPublishedHomepageRows = cache(", "shared request lookup");
  assertContains(store, "const rows = await getPublishedHomepageRows(locale)", "homepage uses shared lookup");
  assertContains(history, 'const rows = await getPublishedHomepageRows("tr")', "history uses shared lookup");
  assertContains(history, 'rows.find((row) => row.contentKey === "history")', "history selected independently");
  assertContains(history, "migrateLegacyHistoryContent(mergeHistoryContent(raw))", "legacy and default history behavior");
  assertContains(history, "return { ...historyDefaults }", "history fallback remains");
  assert.equal((store.match(/prisma\.\$queryRaw/g) || []).length, 1, "one shared SQL definition");
  assertNotContains(history, "prisma.$queryRaw", "no duplicate history SQL");
  assertNotContains(store, "unstable_cache", "no persistent CMS cache");
});
