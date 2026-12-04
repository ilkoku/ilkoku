import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { recentPublishedSitemapUrls, selectIndexNowUrls } from "./prepare-indexnow-payload.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = (relativePath) => readFileSync(join(ROOT, relativePath), "utf8");
const contains = (text, fragment, label) =>
  assert.ok(text.includes(fragment), `${label} must contain ${JSON.stringify(fragment)}`);
const notContains = (text, fragment, label) =>
  assert.ok(!text.includes(fragment), `${label} must not contain ${JSON.stringify(fragment)}`);

test("Book Index public pages expose ranking and freshness SEO signals", () => {
  const overview = source("src/app/en-cok-satanlar/page.tsx");
  const turkey = source("src/app/en-cok-satanlar/turkiye/page.tsx");
  const seo = source("src/lib/book-index/seo.ts");
  const view = source("src/features/book-index/public/BookIndexPublicView.tsx");
  const sitemap = source("src/lib/seo/sitemap-data.ts");

  contains(seo, '"@type": "ItemList"', "ItemList schema");
  contains(seo, '"@type": "Book"', "Book schema");
  contains(seo, "numberOfItems: items.length", "schema item count");
  contains(overview, '"@type": "ItemList"', "overview discovery ItemList schema");
  contains(overview, 'name: "Türkiye Çok Satan Listeleri"', "overview links to the dedicated Turkey page");
  contains(overview, 'name: "Dünya Çok Satan Listeleri"', "overview links to the dedicated global page");
  contains(turkey, "createBookIndexItemListSchema", "Turkey ranking schema");
  contains(overview, "dateModified", "overview freshness schema");
  contains(turkey, "dateModified", "Turkey freshness schema");
  contains(view, "Son veri güncellemesi", "visible freshness");
  contains(view, "Hangi kitap satış kanalının hangi kitabı hangi sıraya koyduğunu", "sales-site rank comparison intent");
  contains(sitemap, "getBookIndexLastObservedAt", "sitemap real freshness");
  contains(sitemap, "lastModified", "sitemap lastModified");
});

test("public site map exposes stable indexable Book Index routes without a transient data gate", () => {
  const siteMapPage = source("src/app/site-haritasi/page.tsx");

  contains(
    siteMapPage,
    "SITE_MAP_PAGES.filter",
    "site-map uses the canonical code-owned route inventory",
  );
  contains(
    siteMapPage,
    "page.indexable !== false",
    "site-map exposes only routes marked indexable",
  );
  notContains(
    siteMapPage,
    "getBookIndexPublicPageContext",
    "stable Book Index discovery is not hidden behind transient data availability",
  );
  notContains(
    siteMapPage,
    "bookIndexPublished",
    "obsolete runtime Book Index publication gate remains removed",
  );
});

test("scheduled IndexNow refresh targets only published Book Index URLs", () => {
  const workflow = source(".github/workflows/indexnow-submit.yml");

  contains(workflow, 'cron: "37 4 * * *"', "daily search refresh schedule");
  contains(workflow, '"src/features/book-index/**"', "Book Index feature trigger");
  contains(workflow, '"src/lib/book-index/**"', "Book Index data/SEO trigger");
  contains(workflow, "__RECENT_PUBLIC__", "scheduled recent public sitemap sentinel");

  const result = selectIndexNowUrls({
    sitemapUrls: [
      "https://ilkoku.com/",
      "https://ilkoku.com/en-cok-satanlar",
      "https://ilkoku.com/en-cok-satanlar/turkiye",
      "https://ilkoku.com/hakkimizda",
    ],
    changedFiles: ["__BOOK_INDEX__"],
  });

  assert.equal(result.mode, "book-index");
  assert.deepEqual(result.urls, [
    "https://ilkoku.com/en-cok-satanlar",
    "https://ilkoku.com/en-cok-satanlar/turkiye",
  ]);
});

test("daily IndexNow selects recent published sitemap updates and gated Book Index only", () => {
  const xml = [
    "<urlset>",
    "<url><loc>https://ilkoku.com/hakkimizda</loc><lastmod>2026-10-21T18:00:00Z</lastmod></url>",
    "<url><loc>https://ilkoku.com/yardim</loc><lastmod>2026-10-17T10:00:00Z</lastmod></url>",
    "<url><loc>https://ilkoku.com/nasil-calisir</loc></url>",
    "<url><loc>https://ilkoku.com/topluluk-kurallari</loc><lastmod>2026-10-25T10:00:00Z</lastmod></url>",
    "<url><loc>https://elsewhere.example/not-ours</loc><lastmod>2026-10-22T00:00:00Z</lastmod></url>",
    "<url><loc>https://ilkoku.com/en-cok-satanlar</loc></url>",
    "</urlset>",
  ].join("");
  const recent = recentPublishedSitemapUrls(xml, new Date("2026-10-22T04:37:00Z"), 36);
  assert.deepEqual(recent, ["https://ilkoku.com/hakkimizda"]);
  const result = selectIndexNowUrls({
    sitemapUrls: [
      "https://ilkoku.com/hakkimizda",
      "https://ilkoku.com/yardim",
      "https://ilkoku.com/nasil-calisir",
      "https://ilkoku.com/topluluk-kurallari",
      "https://ilkoku.com/en-cok-satanlar",
    ],
    changedFiles: ["__RECENT_PUBLIC__"],
    recentPublicUrls: recent,
  });
  assert.equal(result.mode, "recent-public");
  assert.deepEqual(result.urls, [
    "https://ilkoku.com/hakkimizda",
    "https://ilkoku.com/en-cok-satanlar",
  ]);
  const gated = selectIndexNowUrls({
    sitemapUrls: ["https://ilkoku.com/hakkimizda", "https://ilkoku.com/yardim"],
    changedFiles: ["__RECENT_PUBLIC__"],
    recentPublicUrls: recent,
  });
  assert.deepEqual(gated.urls, ["https://ilkoku.com/hakkimizda"]);
});

test("scheduled IndexNow refresh remains fail-closed while Book Index is absent from sitemap", () => {
  const result = selectIndexNowUrls({
    sitemapUrls: [
      "https://ilkoku.com/",
      "https://ilkoku.com/hakkimizda",
    ],
    changedFiles: ["__BOOK_INDEX__"],
  });

  assert.equal(result.mode, "book-index");
  assert.deepEqual(result.urls, []);
});


test("Book Index uses a dedicated social preview for result-sharing CTR", () => {
  const overview = source("src/app/en-cok-satanlar/page.tsx");
  const turkey = source("src/app/en-cok-satanlar/turkiye/page.tsx");
  const image = source("src/app/en-cok-satanlar/opengraph-image.tsx");

  contains(
    overview,
    'image: "/en-cok-satanlar/opengraph-image"',
    "overview social image",
  );
  contains(
    turkey,
    'image: "/en-cok-satanlar/opengraph-image"',
    "Turkey social image",
  );
  contains(image, "1200", "social image width");
  contains(image, "630", "social image height");
  contains(image, "En Çok Satan Kitaplar", "search-intent social headline");
  contains(image, "Site sıraları değiştirilmez", "site-rank trust signal");
});


test("homepage footer reuses the cached full publication decision", () => {
  const homepage = source("src/features/homepage/HomepageExperience.tsx");

  contains(
    homepage,
    "getBookIndexFooterDiscoveryEnabled().catch(() => false)",
    "homepage footer evaluates the full Turkey publication threshold",
  );
  contains(
    homepage,
    "bookIndexPublished={bookIndexPublished}",
    "homepage footer receives the published Book Index state",
  );
});

test("Book Index maintains a gated site-wide footer link with cached decision", () => {
  const footer = source("src/components/content/PublicTrustFooter.tsx");
  const renderer = source("src/components/content/PublicSiteFooter.tsx");

  contains(
    footer,
    "getBookIndexFooterDiscoveryEnabled().catch(() => false)",
    "footer uses the same fail-closed public gate",
  );
  contains(
    renderer,
    '{ href: "/en-cok-satanlar", label: "En Çok Satanlar" }',
    "footer Book Index discovery link",
  );
  contains(
    renderer,
    "const platformLinks: PublicSiteLink[] = props.bookIndexPublished",
    "footer link only appears when publication is actually allowed",
  );
});

test("footer uses a shared 30-second boolean cache while real rankings remain fresh", () => {
  const access = source("src/lib/book-index/public-access.ts");
  const footer = source("src/components/content/PublicTrustFooter.tsx");
  const homepage = source("src/features/homepage/HomepageExperience.tsx");
  contains(access, "getBookIndexFooterDiscoveryEnabled = unstable_cache(", "cross-request boolean cache");
  contains(access, "Boolean(await getBookIndexPublicPageContext(100))", "same gate and threshold");
  contains(access, '["ilkoku-book-index-footer-discovery-v1"]', "distinct cache key");
  contains(access, "{ revalidate: 30 }", "30-second decision freshness");
  contains(access, "getBookIndexPublicReadModel(limit)", "book routes keep request-fresh rankings");
  notContains(footer, "getBookIndexPublicPageContext(", "shared footer avoids direct ranking reads");
  notContains(homepage, "getBookIndexPublicPageContext(", "homepage avoids direct ranking reads");
});

test("Book Index Turkey TTFB threshold is confirmed twice without changing the other route gate", () => {
  const audit = source(".github/workflows/book-index-live-link-performance.yml");
  contains(audit, '"/en-cok-satanlar/turkiye"', "same Turkey live URL");
  contains(audit, "Turkey TTFB confirmation:", "slow Turkey first response triggers second sample");
  contains(audit, "n>1.5", "Turkey alert uses stricter 1.5 second threshold");
  contains(audit, "sleep 4", "repeated read is paced");
  contains(audit, "isolated TTFB spike did not repeat", "transient spikes do not raise false alarm");
  contains(audit, "CIRCUIT BREAKER: Turkey calibration blocked by edge", "repeat sample stops on bot block");
  contains(audit, "n>2.5", "other eight-route alert threshold remains unchanged");
  contains(audit, '[[ "${check_status:-000}" != "200" ]]', "second response must be HTTP 200");
  contains(audit, "failed=1", "HTTP failure is never hidden by calibration");
  notContains(audit, "prisma", "read-only canary never writes to application database");
});
