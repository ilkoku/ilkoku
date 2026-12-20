import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { parseSitemapUrls, selectIndexNowUrls } from "./prepare-indexnow-payload.mjs";
import { mainTextFromHtml, compareMainContent, imageAltFromHtml, structuredDataFromHtml, inspectBreadcrumbHierarchy, publicHeaderMenuLinksFromHtml, buildHomeReachability, publicOffSitemapPath, verifyPublicOffSitemapLinks } from "./power-seo-live-census.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = (relativePath) => readFileSync(join(ROOT, relativePath), "utf8");

function assertContains(text, fragment, label) {
  assert.ok(text.includes(fragment), `${label} must contain ${JSON.stringify(fragment)}`);
}

function assertNotContains(text, fragment, label) {
  assert.equal(text.includes(fragment), false, `${label} must not contain ${JSON.stringify(fragment)}`);
}

test("global public routes share one canonical SEO and social brand identity", () => {
  const brand = source("src/lib/public-brand.ts");
  const homepage = source("src/app/page.tsx");
  const layout = source("src/app/layout.tsx");
  const socialImagePrepare = source("scripts/prepare-social-images.mjs");
  const ogAlt = source("src/app/opengraph-image.alt.txt");
  const twitterAlt = source("src/app/twitter-image.alt.txt");
  const exactTitle = "İlkOku | Dijital Yazar Platformu – İlk cümle, ilk adım";

  assertContains(brand, `publicBrandTitle = "${exactTitle}"`, "canonical homepage/social title");
  assertContains(brand, 'publicBrandPositioning = "Dijital Yazar Platformu"', "brand positioning");
  assertContains(brand, 'publicBrandShortSlogan = "İlk cümle, ilk adım"', "short social slogan");
  assertContains(brand, 'publicBrandEditorialSlogan = "İlk cümle, ilk okurun, ilk adımın."', "editorial slogan remains distinct");

  assertContains(homepage, "const homeTitle = publicBrandTitle", "homepage title consumes canonical brand title");
  assertContains(homepage, "const homeSocialImage = publicBrandSocialImage", "homepage social artwork consumes canonical brand image");
  assertContains(homepage, "title: homeTitle", "homepage Open Graph/Twitter title source");
  assertContains(layout, "title: publicBrandTitle", "global metadata default title");
  assertContains(layout, "title: publicBrandTitle", "global Open Graph/Twitter title source");
  assertContains(layout, "images: [{ url: publicBrandSocialImage", "global Open Graph image");
  assertContains(layout, "images: [publicBrandSocialImage]", "global Twitter image");
  assertContains(layout, '"max-image-preview": "large"', "global large Google image previews");
  assertContains(layout, '"max-snippet": -1', "global unlimited Google snippet preview");
  assertContains(layout, '"max-video-preview": -1', "global unlimited Google video preview");

  assert.equal(
    existsSync(join(ROOT, "public/og/ilkoku-social-selected-2026.webp")),
    true,
    "selected source social image must exist",
  );
  assertContains(socialImagePrepare, "ilkoku-social-selected-2026.webp", "selected social image source");
  assertContains(socialImagePrepare, "opengraph-image.jpg", "static Open Graph output");
  assertContains(socialImagePrepare, "twitter-image.jpg", "static Twitter output");
  assertContains(socialImagePrepare, ".resize(1200, 630", "social image dimensions");
  assertContains(ogAlt, "İlkOku — Dijital Yazar Platformu", "Open Graph alt brand");
  assertContains(ogAlt, "İlk cümle, ilk adım.", "Open Graph alt slogan");
  assert.equal(twitterAlt, ogAlt, "Twitter and Open Graph image alt text stay aligned");
  assertContains(homepage, 'keywords: ["dijital yazar platformu", "digital yazar platformu"]', "approved homepage meta keywords remain present");
  assertContains(homepage, "const homeDescription = publicBrandDescription", "homepage keeps canonical metadata description");
  assertContains(layout, "description: publicBrandDescription", "global metadata keeps canonical brand description");
});

test("homepage structured data describes the real platform and links existing entity IDs", () => {
  const homepage = source("src/app/page.tsx");
  const layout = source("src/app/layout.tsx");
  assertContains(homepage, '"@type": "WebPage"', "homepage WebPage");
  assertContains(homepage, '"@type": "Service"', "digital platform service");
  assertContains(homepage, 'isPartOf: { "@id": "https://ilkoku.com/#website" }', "website reference");
  assertContains(homepage, 'provider: { "@id": "https://ilkoku.com/#organization" }', "organization reference");
  assertContains(homepage, 'mainEntity: { "@id": "https://ilkoku.com/#platform-service" }', "service reference");
  assertContains(homepage, 'significantLink: [', "homepage declares significant business and legal links");
  assertContains(homepage, '"https://ilkoku.com/hakkimizda"', "homepage structured data links about");
  assertContains(homepage, '"https://ilkoku.com/iletisim"', "homepage structured data links contact");
  assertContains(homepage, '"https://ilkoku.com/yasal/kullanim-sartlari"', "homepage structured data links terms");
  assertContains(homepage, 'JSON.stringify(homepageSchema)', "server-rendered JSON-LD");
  assertContains(layout, '/#website', "website identifier");
  assertContains(layout, '/#organization', "organization identifier");
});

test("Organization schema includes the publicly stated city-level address and contact email", () => {
  const layout = source("src/app/layout.tsx");
  assertContains(layout, '"@type": "Organization"', "organization entity");
  assertContains(layout, '"@type": "PostalAddress"', "postal address node");
  assertContains(layout, 'addressLocality: "Kadıköy"', "publicly stated district");
  assertContains(layout, 'addressRegion: "İstanbul"', "publicly stated city");
  assertContains(layout, 'addressCountry: "TR"', "country code");
  assertContains(layout, 'telephone: "+90 216 111 11 11"', "public contact phone");
  assertContains(layout, "email: siteContact.generalEmail", "public contact email");
  assertContains(layout, "email: siteContact.supportEmail", "support contact email");
});

test("homepage metadata uses the previously approved wording without ecosystem language", () => {
  const expected = "Yazarları, okurları, editörleri ve yayınevlerini buluşturan dijital platform";
  const brand = source("src/lib/public-brand.ts");
  const homepage = source("src/app/page.tsx");
  const layout = source("src/app/layout.tsx");
  const experience = source("src/features/homepage/HomepageExperience.tsx");

  assertContains(brand, `publicBrandDescription = "${expected}"`, "approved homepage SEO description");
  assertNotContains(brand.toLocaleLowerCase("tr-TR"), "ekosistem", "retired homepage SEO description vocabulary");
  assertContains(experience, expected, "metadata and previously approved visible homepage copy remain aligned");
  assertContains(homepage, "const homeDescription = publicBrandDescription", "homepage SEO/Open Graph/Twitter all consume approved description");
  assertContains(layout, "description: publicBrandDescription", "global fallback metadata uses approved description");
  assertContains(layout, "description: publicBrandDescription", "WebSite structured data uses approved description");
});

test("editor public SEO title upgrade only matches the original generic CMS title", () => {
  const page = source("src/app/editorler-icin/page.tsx");
  const copy = source("src/content/for-editors.ts");
  assertContains(copy, 'seoTitle: "Editörlük ve Eser Değerlendirme | İlkOku"', "stronger editor search title");
  assertContains(page, 'const legacyEditorSeoTitle = "Editörler İçin | İlkOku"', "exact legacy title match");
  assertContains(page, 'page.seoTitle === legacyEditorSeoTitle ? forEditorsPageContent.seoTitle : page.seoTitle', "preserve customized published CMS title");
  assertContains(page, "title: seoTitle", "SEO title is used for page and social metadata");
});

test("robots.txt permits all crawlers without removing private response protections", () => {
  const robots = source("src/app/robots.txt/route.ts");
  const nextConfig = source("next.config.ts");
  const proxy = source("src/proxy.ts");
  const footerApi = source("src/app/api/site-content/footer-navigation/route.ts");
  const announcementApi = source("src/app/api/public-announcements/route.ts");

  assertContains(robots, '"User-agent: *"', "all crawler user agents use the same rules");
  assertContains(robots, '"Allow: /"', "all paths can be fetched so crawlers can see HTTP/noindex policy");
  assertContains(robots, '"Content-Signal: search=yes, ai-train=no"', "crawler content usage signal");
  assertNotContains(robots, "Disallow:", "robots.txt does not prohibit any crawler route");
  assertContains(robots, '"Sitemap: https://ilkoku.com/sitemap.xml"', "sitemap remains published");

  assertContains(nextConfig, "const privateRouteHeaders", "private route index exclusion still configured");
  assertContains(nextConfig, 'value: "noindex, nofollow, noarchive"', "private HTTP noindex protection persists");
  assertContains(proxy, "isProtectedPath(pathname)", "protected route authentication is unchanged");
  assertContains(footerApi, '"X-Robots-Tag": "noindex, noarchive"', "published footer API remains noindex");
  assertContains(announcementApi, '"X-Robots-Tag": "noindex, noarchive"', "announcements API remains noindex");
});

test("public auth entry pages stay crawlable noindex-follow while private workspaces stay protected", () => {
  const robots = source("src/app/robots.txt/route.ts");
  const nextConfig = source("next.config.ts");
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const proxy = source("src/proxy.ts");

  assertContains(nextConfig, "const publicAuthNoindexRouteHeaders", "public auth noindex header inventory");
  assertContains(nextConfig, 'value: "noindex, follow, noarchive"', "public auth X-Robots noindex-follow");

  for (const [route, pagePath] of [
    ["/giris", "src/app/giris/page.tsx"],
    ["/kayit", "src/app/kayit/page.tsx"],
    ["/sifremi-unuttum", "src/app/sifremi-unuttum/page.tsx"],
    ["/sifre-yenile", "src/app/sifre-yenile/page.tsx"],
  ]) {
    const page = source(pagePath);
    if (route === "/sifre-yenile") {
      assertContains(page, "robots: { index: false, follow: true }",
        `${route} unchanged noindex-follow metadata`);
    } else {
      assertContains(page, "createPublicPageMetadata({",
        `${route} uses the existing full-metadata helper`);
      assertContains(page, "noIndex: true",
        `${route} remains noindex-follow`);
      assertContains(page, `canonical: "${route}"`,
        `${route} canonical is stable without query parameters`);
    }
    assertNotContains(robots, `Disallow: ${route}`, `${route} must stay crawlable so noindex can be read`);
    assertNotContains(sitemap, `https://ilkoku.com${route}`, `${route} must stay out of sitemap`);
  }

  for (const route of [
    "/hesabim",
    "/editor",
    "/yazar",
    "/eserlerim",
    "/kutuphanem",
    "/yayinevi",
  ]) {
    assertContains(proxy, `"${route}/:path*"`, `${route} request-time auth matcher`);
    assertContains(nextConfig, `"${route}/:path*"`, `${route} private X-Robots coverage`);
    assertNotContains(sitemap, `https://ilkoku.com${route}`, `${route} private workspace sitemap exclusion`);
  }
});

test("formerly robots-blocked private routes retain independent auth and noindex protections", () => {
  const robots = source("src/app/robots.txt/route.ts");
  const nextConfig = source("next.config.ts");
  const proxy = source("src/proxy.ts");
  assertNotContains(robots, "disallow:", "crawler directives remain open");
  for (const route of ["/hesabim", "/editor", "/eserlerim", "/kutuphanem", "/yayinevi"]) {
    assertContains(nextConfig, `"${route}/:path*"`, `${route} remains HTTP noindex`);
    assertContains(proxy, `"${route}/:path*"`, `${route} remains guarded by authentication`);
  }
});

test("public trust pages are indexable after explicit full-public policy expansion", () => {
  const policy = source("src/lib/soft-launch-search-policy.ts");
  const publicStore = source("src/lib/cms-public-page-store.ts");
  const alwaysIndexBlock = publicStore.split("const alwaysIndexPublicTrustSlugs = new Set([")[1]?.split("]);", 1)[0] ?? "";
  const noindexBlock = policy.split("const SOFT_LAUNCH_NOINDEX_EXACT_PATHS")[1]?.split("]);", 1)[0] ?? "";
  for (const route of ["icerik-ve-yas-politikasi", "topluluk-kurallari", "telif-bildirimi"]) {
    const canonical = `/${route}`;
    const page = source(`src/app/${route}/page.tsx`);
    assertNotContains(noindexBlock, `"${canonical}"`, `${route} no longer soft-launch excluded`);
    assertContains(alwaysIndexBlock, `"${route}"`, `${route} cannot be held noindex by old CMS flag`);
    assertContains(page, `robots: page.noIndex || isSoftLaunchSearchExcludedPath("${canonical}")`, `${route} CMS plus policy metadata`);
    assertContains(page, "follow: true", `${route} keeps public links crawlable`);
    assertContains(page, "alternates: { canonical: page.canonical }", `${route} self canonical intact`);
  }
});

test("CMS trust/legal defaults remain stable while sitemap applies route-level soft-launch filtering", () => {
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const publicStore = source("src/lib/cms-public-page-store.ts");
  const legalStore = source("src/lib/cms-legal-public-store.ts");

  for (const route of [
    "/hakkimizda",
    "/nasil-calisir",
    "/editoryal-standartlar",
    "/icerik-ve-yas-politikasi",
    "/topluluk-kurallari",
    "/telif-bildirimi",
    "/yazarlar-icin",
    "/editorler-icin",
    "/yayinevleri-icin",
    "/yardim",
    "/iletisim",
    "/site-haritasi",
  ]) {
    assertContains(sitemap, route, `${route} sitemap route`);
  }

  for (const slug of [
    "hakkimizda",
    "nasil-calisir",
    "yazarlar-icin",
    "editorler-icin",
    "yayinevleri-icin",
    "editoryal-standartlar",
  ]) {
    assertContains(publicStore, `"${slug}"`, `${slug} always-index public trust policy`);
  }

  for (const slug of [
    "kullanim-sartlari",
    "gizlilik-politikasi",
    "kvkk",
    "cerez-politikasi",
    "telif-hakki-politikasi",
  ]) {
    assertContains(sitemap, `"${slug}"`, `${slug} legal sitemap inventory`);
    assertContains(legalStore, `"${slug}"`, `${slug} always-index legal policy`);
  }

  assertContains(sitemap, 'url: `${baseUrl}/yasal/${slug}`', "legal sitemap URL template");
  assertContains(publicStore, "const noIndex = alwaysIndexPublicTrustSlugs.has(slugPart) ? false : row.noIndex", "public trust CMS noindex override");
  assertContains(legalStore, 'locale === "tr" && alwaysIndexTurkishLegalSlugs.has(definition.slug)', "Turkish legal CMS noindex override");
  assertContains(sitemap, "hasPublishedEditorProfiles", "editor sitemap availability gate");
  assertNotContains(sitemap, "if (row?.noIndex)", "code-owned public trust and legal sitemap exclusion");
  assertNotContains(sitemap, "contentKey LIKE 'guide:%'", "retired guide sitemap inventory");
  assertNotContains(sitemap, "foundationalGuides", "retired foundational guide sitemap source");
  assertContains(sitemap, "contentKey LIKE 'page:tr:%'", "TR generic page sitemap coverage");
  assertContains(sitemap, "SELECT slug, noIndex, updatedAt", "CMS sitemap reads indexability and freshness together");
  assertContains(sitemap, "lastModified: row?.updatedAt ?? new Date(page.updatedAt)", "CMS update time overrides bundled public freshness");
  assertContains(sitemap, ".filter((page) => !page.noIndex && !staticCmsPageSlugs.has(page.slug))", "dynamic CMS noindex exclusion");
  assertContains(sitemap, "status = 'published'", "published-only CMS sitemap boundary");
  assertNotContains(sitemap, '`${baseUrl}/en`', "no EN static sitemap URL");
  assertContains(sitemap, "contentKey NOT LIKE 'legal:en:%'", "EN legal sitemap exclusion");
  assertNotContains(sitemap, "page:en:%", "no EN generic sitemap inventory");
  assertContains(sitemap, '["eserler", "yazarlar", "turler"]', "reopened public sitemap directories");
  assertNotContains(sitemap, 'url: \`${baseUrl}/eserler\`', "retired work directory sitemap route");
  assertNotContains(sitemap, 'url: \`${baseUrl}/yazarlar\`', "retired author directory sitemap route");
  assertNotContains(sitemap, 'url: \`${baseUrl}/turler\`', "retired genre directory sitemap route");
});

test("how-it-works headline and onboarding remain visible without an unnecessary date label", () => {
  const experience = source("src/components/content/HowItWorksExperience.tsx");
  const page = source("src/app/nasil-calisir/page.tsx");
  const freshness = source("src/lib/search-content-freshness.ts");

  assertContains(experience, 'return <><span>{match[1]}{" "}</span><span>{match[2]}</span></>;', "readable split H1 spacing");
  assertContains(experience, "İlkOku&apos;ya nasıl başlanır?", "first-time visitor quick-start instructions");
  assertNotContains(experience, "Genel eser ve yazar katalogları henüz", "user-approved removal of catalogue and publishing disclaimer");
  assertContains(source("src/content/how-it-works.ts"), "İlkOku, yazarların eserlerini oluşturabildiği, geliştirebildiği ve yayımlayabildiği dijital bir yazar platformudur.", "user-approved hero summary");
  for (const role of ["writer", "reader", "editor", "publisher"]) {
    assertContains(experience, `href="/kayit?rol=${role}"`, `direct role-specific onboarding for ${role}`);
  }
  assertContains(freshness, '["/nasil-calisir", HOW_IT_WORKS_QUICK_START_UPDATED_AT]', "route-only content freshness");
  assertContains(page, 'getSearchCodeFreshness("/nasil-calisir")', "structured data uses actual route freshness");
  assertContains(page, "dateModified: updatedAt.toISOString()", "WebPage dateModified remains available for crawlers");
  assertNotContains(experience, "Son güncelleme:", "approved removal of visible last-updated label");
  assertNotContains(page, "updatedAt={updatedAt}", "hero no longer receives a visible-update prop");
});

test("public pillar split hero headings keep semantic spaces without changing line-break design", () => {
  const standards = source("src/components/content/EditorialStandardsExperience.tsx");
  const publishers = source("src/components/content/ForPublishersExperience.tsx");
  assertContains(standards, '{index > 0 ? " " : null}{word}</span>', "editorial standards heading inserts text separation");
  assertContains(publishers, '{index > 0 ? " " : null}{word}</span>', "publisher heading inserts text separation");
  assertNotContains(standards, '<span key={word}>{word}</span>', "standards heading avoids concatenated words");
  assertNotContains(publishers, '<span key={`${word}-${index}`}>{word}</span>', "publisher heading avoids concatenated words");
});

test("homepage H1 text retains natural spaces across visual spans", () => {
  const home = source("src/features/homepage/HomepageExperience.tsx");
  assertContains(home, '{index > 0 ? " " : null}{line}', "homepage SSR hero H1 must separate split text lines");
  assertNotContains(home, '<span key={`${index}-${line}`}>{line}</span>', "homepage must not concatenate H1 lines");
});

test("HTML sitemap links to the published indexable registration agreement", () => {
  const htmlSiteMap = source("src/app/site-haritasi/page.tsx");
  const registrationAgreement = source("src/app/uyelik-sozlesmesi/page.tsx");
  const registrationLayout = source("src/app/uyelik-sozlesmesi/layout.tsx");
  const sitemapData = source("src/lib/seo/sitemap-data.ts");
  assertContains(htmlSiteMap, '{ href: "/uyelik-sozlesmesi", label: "Üyelik Sözleşmesi" }', "HTML legal sitemap links public registration agreement");
  assertContains(htmlSiteMap, "...siteMapLegalLinks.map((link) => link.href)", "CMS sitemap deduplication includes the registration agreement");
  assertContains(htmlSiteMap, "{siteMapLegalLinks.map((link) => (", "HTML legal section renders the added link");
  assertContains(registrationLayout, "createPublicPageMetadata({", "registration agreement metadata generated at its layout boundary");
  assertContains(registrationLayout, 'canonical: "/uyelik-sozlesmesi"', "registration agreement self-canonical");
  assertContains(registrationLayout, 'title: "Platform Kullanım ve Gizlilik Taahhüdü | İlkOku"', "registration agreement unique search title");
  assertContains(registrationLayout, 'description: "İlkOku Platform Kullanım ve Gizlilik Taahhüdü: hesap oluştururken kabul edilen temel üyelik, platform kullanımı ve gizlilik koşullarını inceleyin."', "registration agreement unique description");
  assertNotContains(registrationAgreement, "export const metadata:", "dynamic agreement body must not shadow segment head metadata");
  assertContains(sitemapData, 'url: `${baseUrl}/uyelik-sozlesmesi`', "XML sitemap retains registration agreement");
});

test("public trust hero headings preserve semantic word boundaries", () => {
  for (const file of [
    "src/components/content/ContentAgePolicyExperience.tsx",
    "src/components/content/CommunityRulesExperience.tsx",
    "src/components/content/CopyrightNoticeExperience.tsx",
  ]) {
    const component = source(file);
    assertContains(component, '{index > 0 ? " " : null}{word}', file + " must separate H1 words in SSR HTML");
    assertNotContains(component, '<span key={word}>{word}</span>', file + " must not join words");
    assertNotContains(component, '<span key={`${word}-${index}`}>{word}</span>', file + " must not join words");
  }
});

test("writer and editor split hero titles retain accessible word boundaries", () => {
  for (const page of ["ForWritersExperience", "ForEditorsExperience"]) {
    const experience = source(`src/components/content/${page}.tsx`);
    assertContains(experience, '{index > 0 ? " " : null}{word}</span>', `${page} adds semantic text spacing`);
    assertNotContains(experience, '<span key={`${word}-${index}`}>{word}</span>', `${page} must not concatenate words`);
  }
});

test("SEO content-depth phase 9 adds seven useful category examples and a reader choice guide", () => {
  const hubs = source("src/lib/writing-category-hubs.ts");
  const landing = source("src/components/content/WritingCategoryLandingPage.tsx");
  const readers = source("src/app/okurlar-icin/page.tsx");
  const freshness = source("src/lib/search-content-freshness.ts");

  const caseHeadings = [...hubs.matchAll(/workedExample: \{\s+heading: "([^"]+)"/g)].map((match) => match[1]);
  assert.equal(caseHeadings.length, 7, "each of seven public writing category hubs has a distinct practical case");
  assert.equal(new Set(caseHeadings).size, 7, "avoid repetitive SEO filler disguised as distinct lessons");
  for (const key of ["scenario", "comparison", "assignment"]) {
    assertContains(landing, `hub.workedExample.${key}`, `worked case renders ${key} accessibly`);
  }
  assertContains(landing, 'Uygulamalı tür karşılaştırması', "real genre comparison shown to visitors");
  assertContains(landing, 'Kendi taslağında dene', "visitors get an actual task");
  assertContains(readers, 'id="okur-ihtiyacini-belirle"', "reading school provides a search-intent-led selector");
  assertContains(readers, 'Kitaplara başlayıp yarım bırakıyorum.', "reading habit decision path");
  assertContains(readers, 'Okuyorum ama ayrıntıları unutuyorum.', "active reading decision path");
  assertContains(readers, 'Beğendim diyorum, nedenini açıklayamıyorum.', "literary reading decision path");
  assertContains(readers, 'On beş dakikalık okuma kararı', "realistic quick start case");

  for (const route of [
    "/okurlar-icin",
    "/yazarlar-icin/kurgu",
    "/yazarlar-icin/edebiyat",
    "/yazarlar-icin/akademik",
    "/yazarlar-icin/senaryo-ve-sahne",
    "/yazarlar-icin/cocuk-ve-genclik",
    "/yazarlar-icin/cizgi-anlati",
  ]) {
    assertContains(freshness, `["${route}", PUBLIC_EDUCATION_WORKED_EXAMPLES_UPDATED_AT]`, `material update is tracked for ${route}`);
  }
  assertContains(freshness, 'const INFORMATIONAL_HUB_EXPERT_NOTE_UPDATED_AT = new Date("2026-10-22T20:16:41Z")', "verified Oct 22 informational content update timestamp");
  assertContains(freshness, '["/yazarlar-icin/bilgilendirici", INFORMATIONAL_HUB_EXPERT_NOTE_UPDATED_AT]', "only the informational hub tracks the later expert disclaimer update");
  assertContains(freshness, '["/yazarlar-icin/bilgilendirici/psikoloji", SEO_INDEX_COHORT_TRUST_UPDATED_AT]', "psychology cohort gets stable editorial freshness");
  assertContains(freshness, '["/yazarlar-icin/kurgu/oyku", SEO_INDEX_COHORT_TRUST_UPDATED_AT]', "story discovery cohort gets stable editorial freshness");
  assertContains(freshness, '["/nasil-calisir", HOW_IT_WORKS_QUICK_START_UPDATED_AT]', "unrelated flagship freshness remains unchanged");
});

test("SEO internal-links phase 11 gives three indexable editor lessons contextual onward learning", () => {
  const shell = source("src/components/content/EditorEducationShell.tsx");
  const freshness = source("src/lib/search-content-freshness.ts");
  const livePolicy = source("src/lib/soft-launch-search-policy.ts");
  for (const slug of ["editorluge-baslama", "metin-degerlendirme", "dil-ve-anlatim-editorlugu"]) {
    const freshnessConstant = slug === "editorluge-baslama"
      ? "SEO_INDEX_COHORT_TRUST_UPDATED_AT"
      : "EDITOR_CONTEXTUAL_LEARNING_UPDATED_AT";
    assertContains(shell, `"${slug}": {`, `contextual education step exists for ${slug}`);
    assertContains(freshness, `["/editorler-icin/egitim/${slug}", ${freshnessConstant}]`, `route-specific lastmod for ${slug}`);
    assertContains(livePolicy, `"/editorler-icin/egitim/${slug}"`, `destination remains in intended indexable cohort ${slug}`);
  }
  assertContains(shell, 'aria-label="İlgili editörlük eğitimi"', "accessible contextual learning nav");
  assertContains(shell, "href={contextualStep.href}", "actual href-based crawlable Next Link");
  assertContains(shell, "contextualStep.reason", "natural-language reason before link");
  assertContains(shell, "!previewMode ? EDITOR_EDUCATION_CONTEXTUAL_STEPS[activeCategory.slug] : null", "non-published preview doesn't show contextual navigation");
  assertContains(shell, 'href: "/editorler-icin/egitim/metin-degerlendirme"', "path to evaluation lesson");
  assertContains(shell, 'href: "/editorler-icin/egitim/dil-ve-anlatim-editorlugu"', "path to line edit lesson");
  const targets = [...shell.matchAll(/href: "(\/editorler-icin\/egitim\/[^"]+)"/g)].map((match) => match[1]);
  assert.equal(targets.length, 3, "exactly three useful lesson handoffs, not a sitewide SEO link cloud");
});

test("public footer signup resolves to homepage role section from nested routes", () => {
  const footer = source("src/components/content/PublicSiteFooter.tsx");
  const homepage = source("src/features/homepage/HomepageExperience.tsx");
  assertContains(footer, '<Link prefetch={false} href="/#roller">Üye Ol</Link>', "footer signup stays crawlable without eager prefetch on nested routes");
  assertNotContains(footer, '<a href="#roller">Üye Ol</a>', "nested pages must not link to missing local section");
  assertContains(homepage, 'id="roller"', "homepage role selector is a real target");
});

test("contextual writing guide handoffs use explicit semantic relationships", () => {
  const shell = source("src/components/content/WritingGuideShell.tsx");
  const relatedLinks = source("src/lib/writing-guide-related-links.ts");
  assertContains(shell, 'import { getRelatedWritingGuideSlugs } from "@/lib/writing-guide-related-links";', "reuse semantic relationship policy");
  assertContains(shell, "getRelatedWritingGuideSlugs(activeGenreSlug)", "resolve the active guide's semantic handoffs");
  assertNotContains(shell, "isSoftLaunchSearchPriorityPath", "search-priority cohorts must not define contextual relevance");
  assertContains(relatedLinks, "RELATED_WRITING_GUIDE_SLUGS", "explicit semantic relationship inventory");
  assertContains(shell, 'aria-label="İlgili yazarlık eğitimleri"', "maintain related link navigation");
});

test("all eight released editor lessons publish exactly one Article/Breadcrumb component", () => {
  const slugs = [
    "editorluge-baslama", "metin-degerlendirme", "yapisal-editorluk",
    "dil-ve-anlatim-editorlugu", "tur-editorlugu",
    "editor-notu-ve-geri-bildirim", "yazarla-calismak",
    "yayincilik-ve-profesyonel-editorluk",
  ];
  for (const slug of slugs) {
    const page = source("src/app/editorler-icin/egitim/" + slug + "/page.tsx");
    assertContains(page, 'from "@/components/content/EditorEducationStructuredData"', "editor schema import: " + slug);
    assertContains(page, '<EditorEducationStructuredData', "editor schema component: " + slug);
    assert.equal((page.match(/<EditorEducationStructuredData\b/gu) || []).length, 1,
      "exactly one structured data component: " + slug);
    assertContains(page, 'canonical="/editorler-icin/egitim/' + slug + '"',
      "published canonical target in schema: " + slug);
    const description = /export const metadata: Metadata = createPublicPageMetadata\(\{[\s\S]*?description: "([^"]+)"/u.exec(page)?.[1];
    assert.ok(description, "published metadata description: " + slug);
    assertContains(page, "description=" + JSON.stringify(description),
      "Article description matches page metadata: " + slug);
  }
});

test("Article structured data uses the real public Open Graph image on reader and editor lessons", () => {
  const reader = source("src/app/okurlar-icin/[slug]/page.tsx");
  const editor = source("src/components/content/EditorEducationStructuredData.tsx");
  const brand = source("src/lib/public-brand.ts");
  assertContains(brand, 'publicBrandSocialImage = "/og/ilkoku-social-selected-2026.webp"', "published canonical image path");
  assertContains(reader, 'image: "https://ilkoku.com/og/ilkoku-social-selected-2026.webp"', "reader article image is actually published");
  assertContains(reader, 'images: [{ url: socialImage }]', "reader OG image matches Article image");
  assertContains(editor, 'import { publicBrandSocialImage } from "@/lib/public-brand";', "editor uses the same canonical art");
  assertContains(editor, 'image: `${siteUrl}${publicBrandSocialImage}`', "editor Article image resolves to an absolute HTTPS URL");
  const readerShell = source("src/components/content/ReaderEducationShell.tsx");
  assertNotContains(reader, '"@type": "BreadcrumbList"', "reader lesson route avoids duplicate breadcrumb schema");
  assertContains(readerShell, '"@type": "BreadcrumbList"', "reader lesson shell retains one breadcrumb schema");
  assertContains(readerShell, 'item: new URL(item.url, BASE_URL).toString()', "breadcrumb items retain absolute canonical URLs");
  assertContains(editor, '"@type": "BreadcrumbList"', "editor breadcrumb markup remains in place");
});

test("Madde 12 priority writing-guide Article schemas use the published brand image", () => {
  const brand = source("src/lib/public-brand.ts");
  assertContains(brand, 'publicBrandSocialImage = "/og/ilkoku-social-selected-2026.webp"', "real public artwork is shared");

  for (const path of [
    "src/components/content/WritingGuideStructuredData.tsx",
    "src/app/yazarlar-icin/kurgu/oyku/page.tsx",
    "src/components/content/BatchedEducationGuidePage.tsx",
  ]) {
    const page = source(path);
    assertContains(page, 'import { publicBrandSocialImage } from "@/lib/public-brand";', `${path} uses the existing asset`);
    assertContains(page, 'image: `https://ilkoku.com${publicBrandSocialImage}`', `${path} emits an absolute HTTPS Article image`);
    assertContains(page, 'author: { "@id": "https://ilkoku.com/#organization" }', `${path} reuses one complete global author entity`);
    assertContains(page, 'publisher: { "@id": "https://ilkoku.com/#organization" }', `${path} reuses one complete global publisher entity`);
    assertContains(page, '"@type": "Article"', `${path} retains the Article schema`);
    assertContains(page, '"@type": "BreadcrumbList"', `${path} retains its existing breadcrumb schema`);
  }

  const roman = source("src/app/yazarlar-icin/kurgu/roman/page.tsx");
  assertContains(roman, 'image: `https://ilkoku.com${romanVisuals.hero}`', "already-valid Roman page keeps its own image");
});

test("full public sitemap policy indexes education, trust and available Book Index pages", () => {
  const policy = source("src/lib/soft-launch-search-policy.ts");
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const metadata = source("src/lib/public-page-metadata.ts");
  const productionSmoke = source(".github/workflows/production-smoke.yml");
  const noindexBlock = policy.split("const SOFT_LAUNCH_NOINDEX_EXACT_PATHS")[1]?.split("]);", 1)[0] ?? "";
  const prefixBlock = policy.split("const SOFT_LAUNCH_NOINDEX_PREFIXES")[1]?.split("] as const", 1)[0] ?? "";
  for (const route of [
    "/yardim", "/iletisim", "/site-haritasi",
    "/topluluk-kurallari", "/icerik-ve-yas-politikasi", "/telif-bildirimi",
    "/yasal/kullanim-sartlari", "/yasal/gizlilik-politikasi", "/yasal/kvkk",
    "/yasal/cerez-politikasi", "/yasal/telif-hakki-politikasi",
  ]) {
    assertNotContains(noindexBlock, `"${route}"`, `${route} public information no longer soft-launch excluded`);
  }
  for (const path of [
    "src/app/yardim/page.tsx",
    "src/app/iletisim/page.tsx",
    "src/app/site-haritasi/page.tsx",
  ]) {
    assertContains(source(path), "index: true,", `${path} public utility metadata`);
    assertContains(source(path), "follow: true,", `${path} public utility metadata follow`);
  }
  for (const route of ["/yazarlar-icin", "/okurlar-icin", "/editorler-icin/egitim"]) {
    assertNotContains(prefixBlock, `"${route}"`, `${route} education family opens`);
  }
  assertNotContains(prefixBlock, '"/en-cok-satanlar"', "Book Index is no longer globally excluded");
  assertNotContains(noindexBlock, '"/yeni-cikanlar"', "new releases is indexable");
  assertContains(policy, "filterSoftLaunchSitemapEntries", "same central policy filters XML");
  assertContains(sitemap, "return applySearchCodeFreshness(filterSoftLaunchSitemapEntries(dedupeSitemapEntries([", "DB-backed sitemap still filtered and freshness-aware");
  assertContains(sitemap, "return applySearchCodeFreshness(filterSoftLaunchSitemapEntries(staticFallbackEntries));", "fallback sitemap stays safe");
  assertContains(sitemap, 'url: `${baseUrl}/uyelik-sozlesmesi`', "active public registration agreement included");
  assertContains(metadata, "const effectiveNoIndex = noIndex || isSoftLaunchSearchExcludedPath(canonical);", "metadata and XML use same policy");
  assertContains(productionSmoke, "'<loc>https://ilkoku.com/yazarlar-icin/kurgu/gerilim</loc>'", "long-tail guide required by live sitemap smoke");
  assertContains(productionSmoke, "'<loc>https://ilkoku.com/yasal/kvkk</loc>'", "public legal included by smoke");
  assertContains(productionSmoke, 'en-cok-satanlar', "production smoke verifies live ranking pages conditionally");
});

test("active public help surfaces expose canonical social metadata", () => {
  for (const [path, canonical] of [
    ["src/app/yardim/page.tsx", "/yardim"],
    ["src/app/editorler/page.tsx", "/editorler"],
  ]) {
    const page = source(path);
    assertContains(page, `canonical: "${canonical}"`, `${canonical} canonical`);
    assertContains(page, "openGraph:", `${canonical} Open Graph metadata`);
    assertContains(page, "twitter:", `${canonical} Twitter metadata`);
    assertContains(page, 'const socialImage = "/og/ilkoku-social-selected-2026.webp"', `${canonical} social image fallback`);
  }

  const help = source("src/app/yardim/page.tsx");
  const editors = source("src/app/editorler/page.tsx");
  const editorData = source("src/features/editors/data.ts");
  assertContains(help, '"@type": "FAQPage"', "help FAQ structured data");
  assertContains(help, '"@type": "BreadcrumbList"', "help breadcrumb structured data");
  assertContains(editors, '"@type": "CollectionPage"', "editor directory structured data");
  assertContains(editors, '"@type": "BreadcrumbList"', "editor directory breadcrumb structured data");
  assertContains(editorData, "hasPublishedEditorProfiles = editors.length > 0", "editor directory truthful publication gate");
  assertContains(editors, "index: hasPublishedEditorProfiles", "empty editor directory noindex gate");
});
test("legal pages inherit canonical OG Twitter and language-alternate metadata", () => {
  const legal = source("src/app/yasal/[slug]/page.tsx");
  const helper = source("src/lib/public-page-metadata.ts");

  assertContains(legal, 'createPublicPageMetadata({', "legal shared public metadata helper");
  assertContains(legal, '"tr-TR": `/yasal/${slug}`', "legal TR alternate");
  assertContains(legal, '"x-default": `/yasal/${slug}`', "legal x-default alternate");
  assertContains(helper, "languages?: Record<string, string> | null", "public metadata language alternate contract");
  assertContains(helper, "url: socialImage", "public Open Graph image fallback");
  assertContains(helper, "twitter:", "public Twitter metadata");
  assertContains(helper, 'card: "summary_large_image"', "public Twitter large image card");
  assertContains(helper, "images: [socialImage]", "public Twitter image fallback");
  assertContains(helper, '"max-image-preview": "large"', "large Google image previews");
  assertContains(helper, '"max-snippet": -1', "unlimited Google text snippet preview");
  assertContains(helper, '"max-video-preview": -1', "unlimited Google video preview");
  assertContains(helper, "index: false", "noindex pages remain blocked");
  assertContains(helper, "follow: true", "noindex pages may still follow links");
});

test("IndexNow selects narrow public routes and keeps conservative full-batch fallbacks", () => {
  const sitemapUrls = [
    "https://ilkoku.com/",
    "https://ilkoku.com/nasil-calisir",
    "https://ilkoku.com/hakkimizda",
    "https://ilkoku.com/kitap/ornek-bir",
    "https://ilkoku.com/kitap/ornek-iki",
    "https://ilkoku.com/yasal/kvkk",
  ];

  const parsed = parseSitemapUrls(
    `<?xml version="1.0"?><urlset>
      <url><loc>https://ilkoku.com/</loc></url>
      <url><loc>https://ilkoku.com/nasil-calisir</loc></url>
      <url><loc>https://example.com/disarida</loc></url>
    </urlset>`,
  );
  assert.deepEqual(parsed, [
    "https://ilkoku.com/",
    "https://ilkoku.com/nasil-calisir",
  ]);

  const staticPage = selectIndexNowUrls({
    sitemapUrls,
    changedFiles: ["src/app/nasil-calisir/page.tsx"],
    repoRoot: ROOT,
  });
  assert.equal(staticPage.mode, "diff");
  assert.deepEqual(staticPage.urls, ["https://ilkoku.com/nasil-calisir"]);

  const contentPage = selectIndexNowUrls({
    sitemapUrls,
    changedFiles: ["src/content/how-it-works.ts"],
    repoRoot: ROOT,
  });
  assert.equal(contentPage.mode, "diff");
  assert.deepEqual(contentPage.urls, ["https://ilkoku.com/nasil-calisir"]);

  const homepage = selectIndexNowUrls({
    sitemapUrls,
    changedFiles: ["src/features/homepage/HomepageExperience.tsx"],
    repoRoot: ROOT,
  });
  assert.equal(homepage.mode, "diff");
  assert.deepEqual(homepage.urls, ["https://ilkoku.com/"]);

  const dynamicFamily = selectIndexNowUrls({
    sitemapUrls,
    changedFiles: ["src/app/kitap/[slug]/page.tsx"],
    repoRoot: ROOT,
  });
  assert.equal(dynamicFamily.mode, "diff");
  assert.deepEqual(dynamicFamily.urls, [
    "https://ilkoku.com/kitap/ornek-bir",
    "https://ilkoku.com/kitap/ornek-iki",
  ]);

  for (const changedFile of [
    "src/app/sitemap.xml/route.ts",
    "src/lib/seo/sitemap-data.ts",
    "src/lib/seo/seo-helper.ts",
    "src/lib/soft-launch-search-policy.ts",
    "src/lib/public-content-safety.ts",
    "src/lib/public-taxonomy.ts",
    "src/lib/genre-system.ts",
    "src/lib/genres.ts",
    "src/app/nasil-calisir/public-trust-footer.css",
    "src/lib/public-site-navigation.ts",
    "src/components/content/PublicCmsHydrator.tsx",
    "public/trust-pages/editorial-standards.webp",
  ]) {
    const selection = selectIndexNowUrls({
      sitemapUrls,
      changedFiles: [changedFile],
      repoRoot: ROOT,
    });
    assert.equal(selection.mode, "full", `${changedFile} must keep conservative full IndexNow coverage`);
    assert.deepEqual(selection.urls, sitemapUrls);
  }

  const unrelated = selectIndexNowUrls({
    sitemapUrls,
    changedFiles: ["src/features/contracts/repository.ts"],
    repoRoot: ROOT,
  });
  assert.equal(unrelated.mode, "diff");
  assert.deepEqual(unrelated.urls, []);

  const workflow = source(".github/workflows/indexnow-submit.yml");
  assertContains(workflow, "uses: actions/checkout@v6", "IndexNow repository checkout");
  assertContains(workflow, "fetch-depth: 0", "IndexNow complete push diff");
  assertContains(workflow, 'group: indexnow-${{ github.sha }}',
    "GitHub must not replace previously pending IndexNow runs on new pushes");
  assertContains(workflow, "cancel-in-progress: false",
    "rapid merges must queue rather than cancel earlier IndexNow URL batches");
  assertNotContains(workflow, "cancel-in-progress: true",
    "no silent cancellation of public URL notifications");
  assertContains(workflow, 'git merge-base --is-ancestor "$EXPECTED_SHA" "$live_sha"',
    "production must be at requested push revision or a newer descendant");
  assertContains(workflow, 'BUILD_INFO_URL="https://ilkoku.com/api/build-info"',
    "IndexNow must check production build identity before submit");
  assertContains(workflow, '"src/lib/public-content-safety.ts"',
    "search exclusion changes trigger notification");
  assertContains(workflow, '"src/lib/seo/**"',
    "all shared SEO changes trigger notification");
  assertContains(workflow, 'git diff --name-only "$BEFORE_SHA" "$AFTER_SHA"', "IndexNow changed-file inventory");
  assertContains(workflow, 'echo "__FULL__" > /tmp/indexnow-changed-files.txt', "IndexNow manual/fallback full marker");
  assertContains(workflow, "node scripts/prepare-indexnow-payload.mjs", "IndexNow diff-aware payload selector");
  assertContains(workflow, '"src/features/homepage/**"', "homepage feature IndexNow trigger");
  assertContains(workflow, '"src/lib/public-site-navigation.ts"', "global navigation IndexNow trigger");
  assertContains(workflow, '"src/lib/soft-launch-search-policy.ts"', "soft launch cohort IndexNow trigger");
  assertContains(workflow, '"src/components/content/PublicCmsHydrator.tsx"', "shared public layout IndexNow trigger");
  assertContains(workflow, 'if [[ "$URL_COUNT" == "0" ]]', "IndexNow empty public diff no-op");
});

test("public HTML site map remains a canonical indexable discovery graph", () => {
  const page = source("src/app/site-haritasi/page.tsx");
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const navigation = source("src/lib/public-site-navigation.ts");
  const indexNow = source(".github/workflows/indexnow-submit.yml");
  const smoke = source(".github/workflows/production-smoke.yml");

  assertContains(page, 'alternates: { canonical: "/site-haritasi" }', "site map self canonical");
  assertContains(page, "index: true,", "public site map index");
  assertContains(page, "follow: true,", "public site map follow");
  assertContains(page, "SITE_MAP_PAGES", "code-owned public route inventory");
  assertContains(page, "loadPublishedCmsSiteMapPages()", "published CMS discovery links");
  assertContains(page, "prisma.work.findMany", "published public work discovery links");
  assertContains(page, "isSearchIndexExcludedPublicWorkSlug", "public work search safety exclusion");
  assertContains(page, "publicLegalLinks", "legal discovery links");
  assertContains(page, 'page.indexable !== false', "all indexable code-owned public routes stay discoverable");
  assertNotContains(page, "getBookIndexPublicPageContext", "HTML site map does not hide stable Book Index routes behind transient data availability");
  assertContains(page, 'style={{ color: "#3f3657" }}', "site map links keep explicit readable foreground contrast");
  assertContains(page, "Kitap Endeksi", "site map copy names the current Book Index surface");
  assertNotContains(page, "public içerik yüzeyini", "site map avoids internal technical wording");
  assertContains(navigation, '{ href: "/site-haritasi", label: "Site Haritası" }', "site map footer/support link");
  assertContains(sitemap, "filterSoftLaunchSitemapEntries", "XML sitemap still filters paused product routes");

  assertNotContains(indexNow, "https://ilkoku.com/site-haritasi", "IndexNow changed-file selection remains independent of sitemap inclusion");
  assertContains(smoke, "https://ilkoku.com/site-haritasi", "production smoke verifies live indexable site map");

  for (const cohort of [
    "https://ilkoku.com/yazarlar-icin/kurgu/roman",
    "https://ilkoku.com/okurlar-icin/okumaya-baslama",
    "https://ilkoku.com/editorler-icin/egitim/editorluge-baslama",
  ]) {
    assertContains(indexNow, cohort, `IndexNow waits for live indexable cohort ${cohort}`);
    assertContains(smoke, cohort, `production smoke verifies live cohort ${cohort}`);
  }
});

test("dynamic public work route keeps canonical query noindex and structured-data contracts", () => {
  const book = source("src/app/kitap/[slug]/page.tsx");
  const safety = source("src/lib/public-content-safety.ts");
  const sitemap = source("src/lib/seo/sitemap-data.ts");

  assertContains(book, "const canonical = `/kitap/${work.slug}`", "book self canonical");
  assertContains(book, "index: !searchIndexExcluded", "test-work remains noindex regardless of return path");
  assertContains(book, "follow: !searchIndexExcluded", "search-excluded test/demo works are nofollow");
  assertContains(safety, '"yeni-test209-30820c6a"', "Reader UAT work exact search exclusion");
  assertContains(safety, '"test2-7b0fbe47"', "secondary test work exact search exclusion");
  assertContains(safety, "searchIndexExcludedPublicWorkSlugs.has(normalizedSlug)", "exact work search exclusion");
  assertContains(sitemap, "isSearchIndexExcludedPublicWorkSlug(work.slug)", "sitemap search exclusion contract");
  assertContains(book, "twitter:", "book Twitter metadata");
  assertContains(book, '"@type": "Book"', "book schema");
  assertContains(book, '"@type": "BreadcrumbList"', "book breadcrumb schema");
  assertContains(book, 'name: "Ana Sayfa"', "book public breadcrumb root");
  assertNotContains(book, "/eserler", "retired work directory route");
  assertNotContains(book, "/yazarlar/", "retired public author route");
});
test("SEO center uses one core route catalog and verifies exact live coverage", () => {
  const technical = source("src/app/icerik/seo/SeoTechnicalAudit.tsx");
  const metadata = source("src/app/icerik/seo/SeoMetadataQualityAudit.tsx");
  const routes = source("src/lib/public-seo-routes.ts");
  const navigation = source("src/lib/public-site-navigation.ts");
  const live = source("src/lib/seo-live-verification.ts");

  for (const route of [
    '"/yardim"',
    '"/iletisim"',
    '"/site-haritasi"',
  ]) {
    assertContains(routes, route, `canonical code-owned SEO route ${route}`);
  }
  assertContains(routes, 'hasPublishedEditorProfiles ? ["/editorler"]', "editor route follows real profile availability");

  assertContains(routes, "publicPlatformLinks", "platform routes feed SEO catalog");
  assertContains(routes, "publicTrustLinks", "trust routes feed SEO catalog");
  assertContains(routes, "publicLegalLinks", "legal routes feed SEO catalog");
  assertContains(navigation, 'href: "/hakkimizda"', "about route in canonical public navigation");
  assertContains(navigation, 'href: "/yasal/kullanim-sartlari"', "legal routes in canonical public navigation");
  assertContains(technical, "publicCodeOwnedIndexRoutes", "technical SEO consumes canonical code-owned routes");
  assertContains(technical, 'not: "adult_18"', "technical SEO adult work exclusion");
  assertContains(technical, 'visibility: "public"', "technical SEO discovery visibility boundary");
  assertContains(technical, "isBlockedPublicWorkSlug", "technical SEO blocked work slug exclusion");

  assertContains(live, "publicDefaultCoreSeoRoutes", "live social audit consumes complete core route catalog");
  assertContains(live, "coreSitemapExpectation", "live sitemap uses CMS-aware expected routes");
  assertContains(live, "missingCoreRoutes", "live sitemap verifies required route presence");
  assertContains(live, "zorunlu çekirdek rota eksik", "live sitemap reports missing required routes");
  assertContains(live, "published CMS noindex envanteri okunamadığı için", "live sitemap fails closed when CMS indexability is unreadable");
  assertNotContains(live, "minimumCoreSitemapUrls", "live sitemap must not pass on a magic URL count alone");

  for (const schemaType of ["CollectionPage", "ProfilePage", "FAQPage", "BreadcrumbList"]) {
    assertContains(metadata, schemaType, `structured-data inventory ${schemaType}`);
  }
  assertContains(metadata, 'href="/site-haritasi"', "active structured-data collection link");
  assertContains(live, 'verifySchema("CollectionPage", "/site-haritasi"', "CollectionPage verification uses indexable site map");
  assertNotContains(metadata, 'href="/kesfet"', "member discovery route is not a public SEO action");
  for (const retired of ['"/eserler"', '"/yazarlar"', '"/turler"']) {
    assertNotContains(routes, retired, `retired public SEO route ${retired}`);
    assertContains(navigation, `href: ${retired}`, `reopened public navigation route ${retired}`);
  }
});

test("SEO center and audit API stay Turkish-only", () => {
  const page = source("src/app/icerik/seo/page.tsx");
  const route = source("src/app/api/cms-seo-audit/route.ts");
  const roleCards = source("src/app/icerik/seo/SeoRoleCardsAudit.tsx");

  assertContains(page, 'toLocaleLowerCase("tr-TR")', "SEO Turkish search normalization");
  assertContains(page, "contentKey NOT LIKE 'legal:en:%'", "SEO excludes EN legal");
  assertContains(page, "contentKey NOT LIKE 'guide:en:%'", "SEO excludes EN guides");
  assertContains(page, "contentKey NOT LIKE 'page:en:%'", "SEO excludes EN generic pages");
  assertContains(route, "contentKey NOT LIKE 'legal:en:%'", "audit API excludes EN legal");
  assertContains(route, "contentKey NOT LIKE 'guide:en:%'", "audit API excludes EN guides");
  assertContains(route, "contentKey NOT LIKE 'page:en:%'", "audit API excludes EN generic pages");
  assertContains(route, "WHERE status = 'published'", "audit API published-only boundary");
  assertContains(roleCards, 'getPublishedRoleCardsState("tr")', "role card SEO reads TR state");
  assertNotContains(roleCards, 'getPublishedRoleCardsState("en")', "role card SEO ignores EN state");
  assertNotContains(roleCards, "TR / EN", "role card SEO has no language parity work");
});


test("significant Oct 6 search updates propagate truthful freshness to sitemap and Atom", () => {
  const freshness = source("src/lib/search-content-freshness.ts");
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const atom = source("src/app/recent-updates.atom/route.ts");

  for (const [route, timestamp] of [
    ["/yazarlar-icin/kurgu/roman", "2026-10-06T07:55:57Z"],
    ["/yazarlar-icin/kurgu/oyku", "2026-10-06T07:55:57Z"],
    ["/yazarlar-icin/kurgu/fantastik", "2026-10-06T07:55:57Z"],
    ["/yazarlar-icin/kurgu/bilim-kurgu", "2026-10-06T07:55:57Z"],
    ["/yazarlar-icin/kurgu/distopya", "2026-10-06T07:55:57Z"],
    ["/yazarlar-icin/edebiyat/siir", "2026-10-06T07:55:57Z"],
    ["/okurlar-icin/okumaya-baslama", "2026-10-06T08:04:59Z"],
    ["/yazarlar-icin/kurgu", "2026-10-06T08:33:10Z"],
    ["/yazarlar-icin/edebiyat", "2026-10-06T08:33:10Z"],
    ["/yazarlar-icin/akademik", "2026-10-06T08:33:10Z"],
    ["/yazarlar-icin/bilgilendirici", "2026-10-06T08:33:10Z"],
    ["/yazarlar-icin/senaryo-ve-sahne", "2026-10-06T08:33:10Z"],
    ["/yazarlar-icin/cocuk-ve-genclik", "2026-10-06T08:33:10Z"],
    ["/yazarlar-icin/cizgi-anlati", "2026-10-06T08:33:10Z"],
    ["/okurlar-icin", "2026-10-06T08:33:10Z"],
    ["/editorler-icin/egitim/editorluge-baslama", "2026-10-06T09:14:20Z"],
    ["/editorler-icin/egitim/dil-ve-anlatim-editorlugu", "2026-10-06T09:14:20Z"],
    ["/editorler-icin/egitim/metin-degerlendirme", "2026-10-06T09:14:20Z"],
  ]) {
    assertContains(freshness, `"${route}"`, `${route} route freshness`);
    assertContains(freshness, `new Date("${timestamp}")`, `${route} truthful update timestamp`);
  }

  assertNotContains(
    freshness,
    '["/hakkimizda",',
    "about social-image-only change must not falsify sitemap lastmod",
  );
  assertContains(sitemap, "getSearchCodeFreshness(entry.url)", "sitemap route-specific code freshness");
  assertContains(sitemap, "currentLastModified >= codeFreshness", "newer CMS/content freshness wins");
  assertContains(
    sitemap,
    "return applySearchCodeFreshness(filterSoftLaunchSitemapEntries(dedupeSitemapEntries([",
    "database sitemap applies freshness after indexability filtering",
  );
  assertContains(
    sitemap,
    "return applySearchCodeFreshness(filterSoftLaunchSitemapEntries(staticFallbackEntries));",
    "fallback sitemap applies the same freshness",
  );
  assertContains(atom, "const sitemap = await buildSitemap();", "Atom derives freshness from canonical sitemap inventory");
  assertContains(atom, "const updatedAt = normalizeLastModified(entry.lastModified);", "Atom uses sitemap lastmod as updated");
});

test("sitemap XML route exposes stable HTTP validators", () => {
  const route = source("src/app/sitemap.xml/route.ts");

  assertContains(route, 'buildSitemap()', "sitemap route reuses canonical discovery inventory");
  assertContains(route, 'createHash("sha256")', "sitemap response uses content-derived ETag");
  assertNotContains(route, '"Last-Modified"', "dynamic sitemap must not advertise a stale whole-resource HTTP date");
  assertContains(route, 'request.headers.get("if-none-match")', "sitemap handles If-None-Match");
  assertContains(route, 'replace(/^W\\//i, "")', "sitemap normalizes weak ETags");
  assertContains(route, 'ifNoneMatch.split(",")', "sitemap accepts ETag lists");
  assertContains(route, 'value === "*"', "sitemap honors wildcard If-None-Match");
  assertNotContains(route, 'request.headers.get("if-modified-since")', "an unchanged per-page timestamp must never cause a false sitemap 304");
  assertContains(route, 'status: 304', "sitemap returns 304 for matching content ETags");
  assertContains(route, 'return new Response(xml, { headers });', "changed sitemap XML always returns HTTP 200");
  const productionSmoke = source(".github/workflows/production-smoke.yml");
  assertContains(productionSmoke, 'If-Modified-Since: Fri, 01 Jan 2100 00:00:00 GMT',
    "live production smoke must verify stale date-only conditional requests receive full XML");
  assertContains(productionSmoke, 'conditional_header=(--header "If-Modified-Since:',
    "Atom production smoke uses a date-only conditional request without extra traffic");
  assertContains(route, 'ifNoneMatchMatches(ifNoneMatch, etag)', "sitemap 304 requires matching complete-XML ETag");
  assertContains(route, '"Content-Type": "application/xml; charset=utf-8"', "sitemap keeps XML content type");
});


test("SEO smoke reports public HTML payload sizes without impersonating Googlebot", () => {
  const smoke = source(".github/workflows/seo-indexability-smoke.yml");

  assertContains(smoke, 'USER_AGENT="IlkOku-SEO-Indexability/1.0 (+https://ilkoku.com)"', "dedicated SEO diagnostic user agent");
  assertNotContains(smoke, "Googlebot/2.1", "diagnostic must not impersonate Googlebot");
  assertContains(smoke, 'raw_bytes="$(wc -c < "$body" | tr -d', "raw HTML payload measurement");
  assertContains(smoke, 'gzip_bytes="$(gzip -c "$body" | wc -c', "gzip HTML payload measurement");
  assertContains(
    smoke,
    'echo "PAYLOAD path=$path raw_bytes=$raw_bytes gzip_bytes=$gzip_bytes"',
    "payload diagnostic log",
  );
});


test("manual full-sitemap crawler guard has an achievable pacing budget", () => {
  const workflow = source(".github/workflows/full-public-googlebot-guard.yml");
  const timeoutMinutes = Number(workflow.match(/timeout-minutes: ([0-9]+)/u)?.[1]);
  const requestDelaySeconds = Number(workflow.match(/REQUEST_DELAY_SECONDS=([0-9]+)/u)?.[1]);
  const maxUrls = Number(workflow.match(/MAX_DIAGNOSTIC_URLS=([0-9]+)/u)?.[1]);
  assert.equal(timeoutMinutes, 40, "manual crawl compatibility timeout");
  assert.equal(requestDelaySeconds, 10, "polite crawling gap");
  assert.equal(maxUrls, 150, "manual sitemap size circuit breaker");
  assert.ok(129 * requestDelaySeconds < timeoutMinutes * 60,
    "129 sitemap URLs must fit the job's pacing floor");
  assertContains(workflow, '(( ${#sitemap_urls[@]} <= MAX_DIAGNOSTIC_URLS ))',
    "new sitemap URL volume must not silently overrun the manual diagnostic budget");
  assertContains(workflow, 'USER_AGENT="IlkOku-Public-Crawler-Guard/1.0 (+https://ilkoku.com)"',
    "real Googlebot identity must never be spoofed");
  assertNotContains(workflow, "Googlebot/2.1", "never impersonate Googlebot");
});

test("indexing diagnostics and GSC submission stay aligned with the focused live cohort", () => {
  const smoke = source(".github/workflows/seo-indexability-smoke.yml");
  const crawlerGuard = source(".github/workflows/full-public-googlebot-guard.yml");
  const inspection = source("scripts/gsc-url-inspection.mjs");
  const submit = source("scripts/gsc-sitemap-submit.mjs");
  const submitWorkflow = source(".github/workflows/gsc-sitemap-submit.yml");
  const census = source("scripts/gsc-full-index-census.mjs");

  assertContains(
    smoke,
    'local url="https://ilkoku.com${path}"',
    "noindex diagnostic must fetch the requested İlkOku path",
  );
  assertNotContains(
    smoke,
    "https://ilkoku.com.github/workflows/seo-indexability-smoke.yml",
    "broken workflow-file URL must never be used as a page target",
  );

  for (const route of [
    "https://ilkoku.com/nasil-calisir",
    "https://ilkoku.com/yazarlar-icin",
    "https://ilkoku.com/editorler-icin",
    "https://ilkoku.com/yayinevleri-icin",
    "https://ilkoku.com/editoryal-standartlar",
    "https://ilkoku.com/yazarlar-icin/kurgu/roman",
    "https://ilkoku.com/okurlar-icin/okumaya-baslama",
    "https://ilkoku.com/editorler-icin/egitim/editorluge-baslama",
  ]) {
    assertContains(smoke, route, route + " current smoke cohort");
    assertContains(submit, route, route + " GSC sitemap submit cohort");
  }

  for (const route of [
    "https://ilkoku.com/",
    "https://ilkoku.com/nasil-calisir",
    "https://ilkoku.com/hakkimizda",
    "https://ilkoku.com/yazarlar-icin",
    "https://ilkoku.com/okurlar-icin",
    "https://ilkoku.com/editorler-icin",
    "https://ilkoku.com/yayinevleri-icin",
    "https://ilkoku.com/editoryal-standartlar",
    "https://ilkoku.com/yazarlar-icin/kurgu",
    "https://ilkoku.com/yazarlar-icin/edebiyat",
    "https://ilkoku.com/yazarlar-icin/akademik",
    "https://ilkoku.com/yazarlar-icin/bilgilendirici",
    "https://ilkoku.com/yazarlar-icin/senaryo-ve-sahne",
    "https://ilkoku.com/yazarlar-icin/cocuk-ve-genclik",
    "https://ilkoku.com/yazarlar-icin/cizgi-anlati",
    "https://ilkoku.com/yazarlar-icin/kurgu/roman",
    "https://ilkoku.com/yazarlar-icin/kurgu/oyku",
    "https://ilkoku.com/yazarlar-icin/kurgu/fantastik",
    "https://ilkoku.com/yazarlar-icin/kurgu/bilim-kurgu",
    "https://ilkoku.com/yazarlar-icin/kurgu/distopya",
    "https://ilkoku.com/yazarlar-icin/edebiyat/siir",
    "https://ilkoku.com/okurlar-icin/okumaya-baslama",
    "https://ilkoku.com/editorler-icin/egitim/editorluge-baslama",
    "https://ilkoku.com/editorler-icin/egitim/dil-ve-anlatim-editorlugu",
    "https://ilkoku.com/editorler-icin/egitim/metin-degerlendirme",
  ]) {
    assertContains(smoke, route, route + " full soft-launch smoke cohort");
  }

  for (const staleTarget of [
    '"https://ilkoku.com/en-cok-satanlar"',
    '"https://ilkoku.com/en-cok-satanlar/dunya"',
    '"https://ilkoku.com/yasal/kullanim-sartlari"',
  ]) {
    assertNotContains(submit, staleTarget, staleTarget + " stale GSC submit target");
  }

  assertContains(
    inspection,
    "/hakkimizda",
    "About page must be part of the current URL Inspection cohort",
  );
  assertContains(
    crawlerGuard,
    "mapfile -t sitemap_urls",
    "manual crawler guard must derive URLs from the live sitemap",
  );
  assertNotContains(
    crawlerGuard,
    "RUN-19-URL-CRAWLER-DIAGNOSTIC",
    "crawler confirmation must not freeze an obsolete URL count",
  );
  assertNotContains(
    submitWorkflow,
    "  push:",
    "GSC submit must not silently skip an automatic submission",
  );
  assertNotContains(
    submitWorkflow,
    '"src/lib/soft-launch-search-policy.ts"',
    "policy changes no longer trigger duplicate GSC submissions",
  );
  assertNotContains(
    submitWorkflow,
    '"src/lib/seo/sitemap-data.ts"',
    "sitemap changes are read by GSC without duplicate automatic submissions",
  );
  assertContains(
    submitWorkflow,
    "Require Search Console write OAuth",
    "manual GSC submission fails visibly when write credentials are absent",
  );
  assertContains(
    submitWorkflow,
    "if: github.event_name == 'workflow_dispatch'",
    "manual confirmation remains required only for manual GSC submissions",
  );
  assertContains(
    census,
    'robotsTxtState: countBy(results, "robotsTxtState")',
    "full GSC census must summarize robots state",
  );
});

test("Writer hub includes the real Roman flagship and other indexable priority guides", () => {
  const writerHub = source("src/components/content/ForWritersExperience.tsx");
  const searchPolicy = source("src/lib/soft-launch-search-policy.ts");
  const styles = source("src/app/yazarlar-icin/education-hub.css");
  const links = [
    "/yazarlar-icin/kurgu/roman",
    "/yazarlar-icin/kurgu/oyku",
    "/yazarlar-icin/kurgu/fantastik",
    "/yazarlar-icin/kurgu/bilim-kurgu",
    "/yazarlar-icin/kurgu/distopya",
    "/yazarlar-icin/kurgu/dedektif",
    "/yazarlar-icin/edebiyat/siir",
  ];

  for (const path of links) {
    assertContains(searchPolicy, `"${path}"`, `indexable URL retained ${path}`);
  }
  const directory = source("src/components/content/AllWritingGuidesDirectory.tsx");
  assertContains(writerHub, "<AllWritingGuidesDirectory />", "single education directory is mounted on the writer hub");
  assertContains(directory, "getWritingGuideEntries(hub.category, hub.href).map((guide)", "SSR-rendered real link list");
  assertContains(directory, "<Link href={guide.href}", "crawler-visible href anchors");
  assertContains(styles, ".writers-directory__list", "responsive directory styling");
});

test("Writer hub sitemap lastmod reflects the real November 23 education-directory update", () => {
  const freshness = source("src/lib/search-content-freshness.ts");
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  assertContains(freshness, 'WRITER_HUB_DIRECTORY_UPDATED_AT = new Date("2026-11-23T11:56:02Z")', "accurate server-rendered education-directory update timestamp");
  assertContains(freshness, '["/yazarlar-icin", WRITER_HUB_DIRECTORY_UPDATED_AT]', "route-specific freshness");
  assertContains(sitemap, "applySearchCodeFreshness(", "dynamic sitemap honors changed route timestamp");

  const smoke = source(".github/workflows/production-smoke.yml");
  assertContains(smoke, 'target = "https://ilkoku.com/yazarlar-icin"', "live sitemap smoke selects the writer hub URL");
  assertContains(smoke, 'datetime.fromisoformat("2026-11-23T11:56:02+00:00")', "live smoke enforces the verified directory update time");
  assertContains(smoke, 'if lastmod < expected:', "live smoke rejects stale writer hub lastmod");
});


test("verified public page updates reach XML sitemap and Atom without fabricated timestamps", () => {
  const freshness = source("src/lib/search-content-freshness.ts");
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const atom = source("src/app/recent-updates.atom/route.ts");

  assertContains(freshness, 'HTML_SITE_MAP_DISCOVERY_UPDATED_AT = new Date("2026-10-14T12:56:16Z")', "PR #1701 actual HTML sitemap link change");
  assertContains(freshness, 'REGISTRATION_AGREEMENT_METADATA_UPDATED_AT = new Date("2026-10-15T22:21:25Z")', "PR #1750 actual agreement head update");
  assertContains(freshness, '["/site-haritasi", HTML_SITE_MAP_DISCOVERY_UPDATED_AT]', "site map lastmod mapping");
  assertContains(freshness, '["/uyelik-sozlesmesi", REGISTRATION_AGREEMENT_METADATA_UPDATED_AT]', "agreement lastmod mapping");
  assertContains(sitemap, "getSearchCodeFreshness(entry.url)", "XML sitemap derives truthful route freshness");
  assertContains(atom, "const sitemap = await buildSitemap();", "Atom derives entries from the XML sitemap");
  assertContains(atom, "const updatedAt = normalizeLastModified(entry.lastModified);", "Atom includes genuine lastmod entries only");
  assertNotContains(freshness, '["/yardim",', "do not invent help page lastmod");
  assertNotContains(freshness, '["/iletisim",', "do not invent contact page lastmod");
});

test("Power-SEO adds read-only Turkish-safe content analysis without changing public indexing", () => {
  const center = source("src/app/icerik/seo/page.tsx");
  const audit = source("src/app/icerik/seo/PowerSeoContentAudit.tsx");
  const pkg = JSON.parse(source("package.json"));
  const lock = JSON.parse(source("package-lock.json"));
  assert.equal(pkg.dependencies["@power-seo/content-analysis"], "1.0.19");
  assert.equal(lock.packages[""].dependencies["@power-seo/content-analysis"], "1.0.19");
  assert.equal(lock.packages["node_modules/@power-seo/core"].version, "1.0.19");
  assertContains(center, 'import { PowerSeoContentAudit } from "./PowerSeoContentAudit";', "reuse current protected SEO center");
  assertContains(center, "SELECT bodyJson FROM ContentPage", "analyze genuine CMS content");
  assertContains(center, "<PowerSeoContentAudit", "show analysis on selected page only");
  assertContains(audit, 'import { analyzeContent } from "@power-seo/content-analysis";', "use actual Power-SEO engine");
  assertContains(audit, "if (!bodyFound) return null;", "refuse false scores without content");
  assertContains(audit, "STRUCTURAL_CHECKS.has(item.id)", "exclude English-only language heuristics");
  assertNotContains(audit, "focusKeyphrase: props.title", "do not fabricate focus keyword");
  assertNotContains(audit, "generateMetadata", "do not change public metadata");
  assertNotContains(audit, "robots:", "do not alter robots indexing policy");
});

test("Power-SEO editorially reviewed links connect real writing guides without changing public SEO metadata", () => {
  const guide = source("src/components/content/WritingGuideShell.tsx");
  const requiredPairs = [
    ["akademik-inceleme", "/yazarlar-icin/edebiyat/inceleme"],
    ["cocuk-romani", "/yazarlar-icin/kurgu/roman"],
    ["genc-yetiskin", "/yazarlar-icin/kurgu/roman"],
    ["grafik-roman", "/yazarlar-icin/kurgu/roman"],
    ["roman", "/yazarlar-icin/cizgi-anlati/grafik-roman"],
    ["tarihi-roman", "/yazarlar-icin/bilgilendirici/tarih"],
    ["alternatif-tarih", "/yazarlar-icin/bilgilendirici/tarih"],
  ];
  for (const [sourceSlug, targetPath] of requiredPairs) {
    assertContains(guide, '"' + sourceSlug + '": {', "cross-category source guide " + sourceSlug);
    assertContains(guide, 'href: "' + targetPath + '"', "canonical same-origin target " + targetPath);
  }
  assertContains(guide, "const contextualBridge = activeGenreSlug ? CONTEXTUAL_GUIDE_BRIDGES[activeGenreSlug] : undefined;",
    "only individual guide pages receive contextual links");
  assertContains(guide, "href={contextualBridge.href}", "contextual href rendered as Next Link");
  assertContains(guide, "{contextualBridge.label} →", "natural editorial anchor text exposed");
  assertNotContains(guide, "generateMetadata", "no metadata rewrite");
  assertNotContains(guide, "noindex", "no indexability rules introduced");
  assertNotContains(guide, "dangerouslySetInnerHTML", "no HTML injection introduced");
});

test("Shared homepage footer must own its CSS on every public route, not only the home page", () => {
  const footer = source("src/features/homepage/live-footer.tsx");
  const home = source("src/app/page.tsx");
  const base = source("src/app/nasil-calisir/public-trust-footer.css");
  const qa = source("tests/browser/mobile-smoke.spec.mjs");
  assertContains(footer, 'import "@/app/nasil-calisir/public-trust-footer.css";',
    "common footer imports the one canonical layout and responsive stylesheet");
  assertContains(base, ".public-trust-footer__grid",
    "shared footer css contains the canonical grid for every route");
  assertNotContains(home, 'import "./landing-footer-pro.css";',
    "footer design is not tied to homepage route-only styles");
  assertNotContains(home, 'import "./landing-footer-tight.css";',
    "mobile column behavior is not tied to homepage route");
  assertContains(source("src/components/content/PublicSiteFooter.tsx"), 'className="public-trust-footer"',
    "home page uses the same footer root as public inner pages");
  assertNotContains(footer, "landing-footer", "homepage adapter has no legacy footer theme");
  assertContains(qa, '"/editorler-icin/egitim/tur-editorlugu"',
    "the user-reported editor genre page is part of visual QA");
  assertContains(qa, 'metrics.isSingleColumn',
    "mobile footer layout is checked beyond mere CSS grid presence");
  assertContains(qa, 'metrics.precedingContentBottom',
    "footer/content overlap is checked in browser QA");
});

test("Public writing, reader and editor education templates use one non-nested main landmark", () => {
  const writing = source("src/components/content/WritingGuideShell.tsx");
  assertContains(writing, 'const ContentLandmark = activeGenreSlug ? "div" : "main";',
    "category landing pages own main; genre guides delegate to the inner main");
  assertContains(writing, '<ContentLandmark className="min-w-0">',
    "writing content retains its original CSS class");
  assertContains(writing, "</ContentLandmark>", "conditional writing landmark closes");

  for (const file of [
    "src/components/content/ReaderEducationShell.tsx",
    "src/components/content/EditorEducationShell.tsx",
  ]) {
    const shell = source(file);
    assert.equal(shell.split('<main className="min-w-0">').length - 1, 1,
      file + ": exactly one main opens");
    assert.equal(shell.split("</main>").length - 1, 1, file + ": exactly one main closes");
    assertNotContains(shell, "generateMetadata", file + ": no SEO metadata mutation");
    assertNotContains(shell, "robots:", file + ": no robots policy mutation");
  }

  const blocks = source("src/components/content/PublicCmsPageBlocks.tsx");
  assertContains(blocks, '<main className="min-h-screen',
    "individual genre guides still have an inner main when shell uses div");
  const categories = source("src/components/content/WritingCategoryLandingPage.tsx");
  assertContains(categories, '<h1 className=', "category pages keep their original heading");
  assertNotContains(writing, "robots:", "no writing indexing policy mutation");
});

test("Roman editorial emphasis is rendered as safe semantic strong instead of literal asterisks", () => {
  const editor = source("src/components/content/PublicEditorialDocument.tsx");
  const template = source("src/lib/cms-page-templates.ts");
  assertContains(template, "**Ham fikir:**", "published roman template uses inline emphasis");
  assertContains(template, "**İstediği şey:**", "roman character list uses inline emphasis");
  assertContains(editor, "function renderInlineEmphasis(value: string)",
    "restricted inline emphasis renderer exists");
  assertContains(editor, "<strong key={index}>{part.slice(2, -2)}</strong>",
    "only text inside markers becomes a React strong element");
  assertContains(editor, "renderInlineEmphasis(line.slice(2))",
    "unordered list labels are formatted safely");
  assertContains(editor, "renderInlineEmphasis(block)", "paragraph text is formatted safely");
  assertNotContains(editor, "dangerouslySetInnerHTML",
    "untrusted HTML is not injected to render inline emphasis");
});

test("Power-SEO published analyzer executes on Turkish CMS content", async () => {
  const { analyzeContent } = await import("@power-seo/content-analysis");
  const analysis = analyzeContent({
    title: "Roman Yazma Rehberi",
    metaDescription: "Roman yazarlığı üzerine özgün ve kapsamlı başlangıç rehberi.",
    content: "<h1>Roman Yazma Rehberi</h1><h2>Anlatı Yapısı</h2><p>Romanın karakter ve olay örgüsünü planlayın.</p>",
    locale: "tr-TR",
    siteUrl: "https://ilkoku.com",
  });
  assert.ok(Array.isArray(analysis.results));
  assert.ok(analysis.results.some((result) => result.id === "title-presence"));
  assert.ok(Number.isFinite(analysis.score));
  assert.ok(analysis.maxScore > 0);
});

test("Power-SEO full toolkit is explicitly pinned with verified lockfile entries", () => {
  const pkg = JSON.parse(source("package.json"));
  const lock = JSON.parse(source("package-lock.json"));
  const modules = [
    "ai", "analytics", "audit", "content-analysis", "core", "images",
    "integrations", "links", "meta", "preview", "react", "readability",
    "redirects", "schema", "search-console", "sitemap", "tracking",
  ];
  assert.equal(modules.length, 17);
  for (const name of modules) {
    const id = "@power-seo/" + name;
    assert.equal(pkg.dependencies[id], "1.0.19", id + " dependency");
    assert.equal(lock.packages[""].dependencies[id], "1.0.19", id + " root lock");
    const entry = lock.packages["node_modules/" + id];
    assert.equal(entry?.version, "1.0.19");
    assert.match(entry?.integrity || "", /^sha512-/u);
    assert.match(entry?.resolved || "", /^https:\/\/registry\.npmjs\.org\/@power-seo\//u);
    assert.ok(import.meta.resolve(id).includes("/node_modules/"), id + " resolves");
  }
});

test("Power-SEO independent admin page does not reuse failing CMS SEO query", async () => {
  const page = source("src/app/admin/power-seo/page.tsx");
  const originConfig = source("src/lib/power-seo-origin.ts");
  assertContains(page, 'from "@/lib/power-seo-origin"', "use the shared allowlisted server-fetch origin");
  assertContains(page, "new URL(path, getPowerSeoFetchOrigin())", "audit local app pages in CI without Cloudflare runner egress");
  assertContains(originConfig, 'const ALLOWED_FETCH_ORIGINS = new Set([', "explicit request-origin allowlist");
  const workflow = source(".github/workflows/ci.yml");
  const playwright = source("playwright.config.mjs");
  assertContains(playwright, 'const port = 3100', "Playwright starts Next.js on its known local port");
  assertContains(workflow, 'POWER_SEO_FETCH_ORIGIN: "http://127.0.0.1:3100"', "CI Power-SEO fetch target matches the Playwright server");
  assertContains(originConfig, '"http://localhost:3000"', "loopback HTTP is limited to the CI app origin");
  assertContains(originConfig, '"http://127.0.0.1:3100"', "Power-SEO accepts only the actual Playwright webServer origin");
  assertContains(originConfig, 'return ALLOWED_FETCH_ORIGINS.has(origin) ? origin : POWER_SEO_PUBLIC_ORIGIN',
    "untrusted configured origins fall back to canonical production origin");
  const adminNavigation = source("src/lib/admin-navigation.ts");
  const adminLayout = source("src/app/admin/layout.tsx");
  const config = source("next.config.ts");
  assertContains(page, 'from "@power-seo/audit"', "real audit engine");
  assertContains(page, 'from "@power-seo/content-analysis"', "real content analyzer");
  assertContains(page, "inspectLivePage(path)", "explicit one-URL live HTML audit");
  assertContains(page, 'redirect: "manual"', "no off-site redirect");
  assertContains(page, "AbortSignal.timeout(8000)", "bounded same-site request");
  assertContains(page, 'safePath(raw)', "restrict user-provided URL to site paths");
  assertContains(page, "Denetim yapılmadı:", "surface failures rather than false success");
  assertNotContains(page, "ContentPage", "independent of CMS database");
  assertNotContains(page, "prisma", "no database prerequisite");
  assertNotContains(page, "generateMetadata(", "no public metadata mutation");
  assertContains(adminNavigation, 'label: "Power-SEO"', "admin navigation entry");
  assertContains(adminLayout, 'user.role !== "admin"', "admin role enforced");
  assertContains(config, '"/sistem-yonetimi/:path*"', "private route noindex header");
  const { auditPage } = await import("@power-seo/audit");
  const report = auditPage({
    url: "https://ilkoku.com/nasil-calisir",
    title: "İlkOku Nasıl Çalışır",
    metaDescription: "İlkOku hizmetini ve yazarların eserlerini nasıl paylaşacağını açıklayan bilgilendirme.",
    canonical: "https://ilkoku.com/nasil-calisir",
    headings: ["h1:İlkOku Nasıl Çalışır"],
    statusCode: 200,
  });
  assert.ok(Number.isFinite(report.score), "actual engine returned numeric audit score");
  assert.ok(Array.isArray(report.rules), "actual engine produced findings");
});

test("Power-SEO independent operational tabs stay read-only and bounded", async () => {
  const dashboard = source("src/app/admin/power-seo/page.tsx");
  const operations = source("src/app/admin/power-seo/PowerSeoOperations.tsx");
  assertContains(operations, 'from "@/lib/power-seo-origin"', "operations use the allowlisted fetch origin");
  assertContains(operations, 'fetch(FETCH_ORIGIN + "/sitemap.xml"', "read the sitemap through the local or production site origin");
  assertContains(operations, "new URL(parsed.pathname, FETCH_ORIGIN)", "fetch same-origin public HTML using only its validated path");
  assertContains(operations, "const ORIGIN = POWER_SEO_PUBLIC_ORIGIN", "validate sitemap entries against canonical production origin");
  const css = source("src/app/admin/power-seo/PowerSeoDashboard.module.css");
  assertContains(dashboard, 'import { validateSchema, type SchemaObject } from "@power-seo/schema"', "real JSON-LD validator");
  assertContains(dashboard, '<PowerSeoOperations mode={scanMode} slice={requestedSlice} />', "bounded operations render only in site tools");
  assertContains(dashboard, 'activeTab === "tarama"', "task-first site audit panel");
  assertContains(dashboard, "JSON.parse(script[2])", "analyze actual HTML JSON-LD");
  assertContains(operations, 'import { validateSitemapUrl } from "@power-seo/sitemap"', "sitemap package active");
  assertContains(operations, 'import { buildLinkGraph, analyzeLinkEquity, suggestLinks } from "@power-seo/links"', "graph package active");
  assertContains(operations, 'from "@power-seo/redirects"', "redirect package active");
  assertContains(operations, "const PAGE_LIMIT = 4", "bounded origin scanning");
  assertContains(operations, 'redirect: "manual"', "do not follow redirects during scans");
  assertContains(operations, "AbortSignal.timeout(", "bound external requests");
  assertNotContains(operations, "prisma", "standalone operations do not depend on CMS DB");
  assertNotContains(operations, "$executeRaw", "no database mutations");
  assertNotContains(dashboard, "generateMetadata(", "no public metadata rewrite");
  assertContains(css, "overflow-wrap:anywhere", "mobile long URLs wrap");
  const [{ buildLinkGraph }, { validateSitemapUrl }, { validateSchema }, { isDestinationSafe }] = await Promise.all([
    import("@power-seo/links"),
    import("@power-seo/sitemap"),
    import("@power-seo/schema"),
    import("@power-seo/redirects"),
  ]);
  const graph = buildLinkGraph([
    { url: "https://ilkoku.com/", links: ["https://ilkoku.com/nasil-calisir"] },
    { url: "https://ilkoku.com/nasil-calisir", links: ["https://ilkoku.com/"] },
  ]);
  assert.ok(graph.totalLinks > 0, "real internal link graph computed");
  assert.equal(graph.nodes.get("https://ilkoku.com/")?.outboundCount, 1,
    "root-page link counts must come from the slash-terminated graph node");
  assertContains(operations, 'parsedUrl.pathname === "/" ? parsedUrl.origin + "/"',
    "admin link audit must keep the root slash when finding the homepage graph node");
  assertContains(operations, "sample.graph.nodes.get(graphKey)",
    "render the graph counts from the correct normalized node");
  assert.equal(validateSitemapUrl({ loc: "https://ilkoku.com/" }).valid, true);
  assert.equal(validateSitemapUrl({ loc: "x" }).valid, false);
  assert.equal(validateSchema({ "@type": "Article" }).valid, false, "missing required article fields caught");
  assert.equal(isDestinationSafe("/nasil-calisir", "javascript:alert(1)"), false);
});

test("Power-SEO 17 modules are used in bounded admin diagnostics and protected provider API", async () => {
  const panel = source("src/app/admin/power-seo/page.tsx");
  const operations = source("src/app/admin/power-seo/PowerSeoOperations.tsx");
  const fullSite = source("src/app/admin/power-seo/FullSiteLinkAudit.tsx");
  const local = source("src/app/admin/power-seo/PowerSeoLocalDiagnostics.tsx");
  const providers = source("src/app/api/admin/power-seo/providers/route.ts");
  const controls = source("src/app/admin/power-seo/PowerSeoProviderChecks.tsx");
  const modules = new Set(
    [panel, operations, fullSite, local, providers].flatMap((code) =>
      [...code.matchAll(/from ["']@power-seo\/([a-z-]+)["']/gu)].map((match) => match[1]),
    ),
  );
  assert.deepEqual([...modules].sort(), [
    "ai", "analytics", "audit", "content-analysis", "core", "images",
    "integrations", "links", "meta", "preview", "react", "readability",
    "redirects", "schema", "search-console", "sitemap", "tracking",
  ]);
  assertContains(panel, '<strong>17</strong><span>Kod entegrasyonu (API yetkisi ayrı)</span>', "inventory is not a claim that external APIs are authorized");
  assertContains(panel, "<PowerSeoProviderChecks />", "manual API interface");
  assertContains(panel, "<PowerSeoLocalDiagnostics />", "safe isolated helpers");
  assertContains(providers, 'getCurrentUser()', "server-side session protection");
  assertContains(providers, "process.env.GSC_SITE_URL", "reuse existing workflow GSC property configuration");
  assertContains(providers, "process.env.GSC_OAUTH_CLIENT_ID", "reuse read-only GSC OAuth");

  assertContains(providers, 'browserOrigin.origin === ORIGIN', "fixed site origin supports proxy");
  assertContains(providers, 'browserOrigin.port === requestUrl.port', "local testing only on loopback");
  assertContains(providers, 'request.headers.get("sec-fetch-site") === "cross-site"', "cross-site requests rejected");
  assertContains(providers, 'if (!trustedOrigin', "missing or invalid origin rejected");
  assertNotContains(providers, 'hostname !== expectedHostname', "no proxy-internal hostname comparison");
  assertContains(providers, 'browserOrigin.origin === ORIGIN', "fixed public origin supports Hostinger proxy rewriting");
  assertContains(providers, 'browserOrigin.port === requestUrl.port', "loopback integration test remains bounded");
  assertContains(providers, 'request.headers.get("sec-fetch-site") === "cross-site"', "cross-site browser requests rejected");
  assertContains(providers, 'if (!trustedOrigin', "missing or invalid origin rejected");
  assertNotContains(providers, 'hostname !== expectedHostname', "do not compare against proxy-internal request hostname");
  assertContains(providers, 'user.role !== "admin"', "server-side role guard");
  assertContains(providers, 'method: "POST"', "external provider requests require explicit POST");
  assertContains(providers, 'maxRetries: 0', "bounded paid provider retries");
  assertContains(providers, 'rowLimit: 15', "bounded GSC sample");
  assertContains(providers, 'Cache-Control": "private, no-store"', "private API responses");
  assertContains(providers, 'redirect: "manual"', "AI only fetches same-origin public page");
  assertContains(providers, 'max_tokens: 220', "bounded on-demand model output");
  assertContains(providers, 'safePublicPath(rawPath)', "safe same-site path validation");
  assertContains(providers, '"https://api.openai.com/v1/chat/completions"', "real but opt-in model path");
  assertNotContains(providers, "prisma", "provider checks must not write to database");
  assertNotContains(providers, "submitSitemap", "no GSC sitemap state mutation");
  assertNotContains(providers, "deleteSitemap", "no GSC sitemap deletion");
  assertNotContains(providers, "console.log", "no secrets in logs");
  assertContains(controls, 'onClick={() => void check(service.id)}', "user-initiated action");
  assertContains(local, '"use client"', "React package requires explicit client boundary in Next App Router");
  assertContains(local, "createConsentManager()", "tracking module used only in isolated sandbox");
  assertContains(local, "renderMetaTags([", "React metadata element created but not mounted");
  assertContains(local, "analyzeReadability({", "English sample functionality checks");
  assertNotContains(local, "dangerouslySetInnerHTML", "do not inject analytics or metadata");
  const [{ buildDashboardData }, { analyzeReadability }, { createConsentManager }] = await Promise.all([
    import("@power-seo/analytics"), import("@power-seo/readability"), import("@power-seo/tracking"),
  ]);
  assert.equal(buildDashboardData({}).overview.totalPages, 0);
  assert.ok(Number.isFinite(analyzeReadability({ content: "This is a short English sample." }).score));
  const consent = createConsentManager();
  assert.equal(consent.isGranted("analytics"), false);
  assert.equal(consent.isGranted("necessary"), true);
});

test("Power-SEO Google URL Inspection is admin-only, opt-in and read-only", () => {
  const api = source("src/app/api/admin/power-seo/providers/route.ts");
  const controls = source("src/app/admin/power-seo/PowerSeoProviderChecks.tsx");
  assertContains(api, '"gsc-index"', "GSC indexing provider registered");
  assertContains(api, '"https://searchconsole.googleapis.com/v1/urlInspection/index:inspect"', "real Google URL Inspection endpoint");
  assertContains(api, "async function queryGscIndex(rawPath: string)", "bounded single-URL inspection");
  assertContains(api, "const path = safePublicPath(rawPath);", "strict allowed public path");
  assertContains(api, 'siteUrl, languageCode: "tr-TR"', "correct GSC property language request");
  assertContains(api, "Google'ın kayıtlı indeksleme durumu", "results explicitly not live test");
  assertContains(api, 'user.role !== "admin"', "no unauthenticated inspections");
  assertContains(api, 'browserOrigin.origin === ORIGIN', "CSRF origin boundary preserved");
  assertContains(api, 'AbortSignal.timeout(24000)', "inspection time bounded");
  assertContains(api, 'Cache-Control": "private, no-store"', "no shared-cache inspection results");
  assertContains(controls, 'GSC indeks durumunu sorgula', "real GSC index-status UI trigger");
  assertContains(controls, 'onClick={() => void check(service.id)}', "query initiated only by admin action");
  assertContains(controls, 'provider === "gsc-index" ? path : undefined', "path forwarded only for user-directed inspection");
  assertNotContains(api, "indexing.googleapis.com", "never use Google Indexing API to request indexing");
  assertNotContains(api, "indexing:publish", "no Google indexing submission");
});
test("Power-SEO OpenAI API 429 diagnosis separates quota from rate limits without leaking upstream messages", () => {
  const api = source("src/app/api/admin/power-seo/providers/route.ts");
  assertContains(api, "async function classifyOpenAiFailure(response: Response)", "dedicated OpenAI error classifier");
  assertContains(api, 'response.status !== 429', "non-429 errors handled independently");
  assertContains(api, '"credit_balance_exhausted"', "credit exhaustion identified");
  assertContains(api, '"organization_usage_limit_exceeded"', "organization usage cap identified");
  assertContains(api, '"project_spend_limit_exceeded"', "project spending cap identified");
  assertContains(api, 'type === "insufficient_quota"', "legacy quota error type handled");
  assertContains(api, 'code === "rate_limit_exceeded"', "rate limiting identified separately");
  assertContains(api, "quotaCodes.includes(code) ? code", "only allowlisted provider error codes returned");
  assertContains(api, "if (!aiResponse.ok) return classifyOpenAiFailure(aiResponse);", "safe classifier used in live request");
  assertNotContains(api, "message: error.message", "raw upstream error message must not be returned");
  assertNotContains(api, "message: payload", "raw upstream payload must not be returned");
});

test("Power-SEO provider readiness and independent live census are truthful and read only", () => {
  const connections = source("src/app/admin/power-seo/PowerSeoConnections.tsx");
  const api = source("src/app/api/admin/power-seo/providers/route.ts");
  const example = source(".env.example");
  const guide = source("docs/power-seo-live-setup.md");
  const census = source("scripts/power-seo-live-census.mjs");
  const workflow = source(".github/workflows/power-seo-live-census.yml");
  assertContains(connections, 'present("GOOGLE_SERVICE_ACCOUNT_EMAIL")', "service account email detected");
  assertContains(connections, 'present("GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY")', "service account private key detected");
  assertNotContains(connections, 'present("GSC_PROPERTY"))', "service account must not require optional property variable");
  assertContains(api, "process.env.GSC_SITE_URL", "Power-SEO accepts property variable used by GSC workflows");
  for (const key of [
    "GSC_SITE_URL", "GSC_OAUTH_CLIENT_ID", "GSC_OAUTH_CLIENT_SECRET",
    "GSC_OAUTH_REFRESH_TOKEN", "GOOGLE_SERVICE_ACCOUNT_EMAIL",
    "GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY", "AHREFS_API_KEY",
    "SEMRUSH_API_KEY", "OPENAI_API_KEY",
  ]) {
    assertContains(example, key + "=", "safe key documentation: " + key);
  }
  assertContains(guide, "Hostinger", "hosting-only runtime secret guidance");
  assertContains(guide, "GitHub Actions secrets", "GitHub secrets are not hosting runtime secrets");
  assertContains(census, "const CONCURRENCY = 2", "safe production crawl concurrency");
  assertContains(census, ".map((url) => inspect(url))", "array callback must not pass index and batch as retry metadata");
  assertNotContains(census, ".map(inspect)", "direct callback falsely flags every second page as recovered retry");
  assertContains(census, 'redirect: "manual"', "no cross-site redirects");
  assertContains(census, "MAX_URLS = 400", "safe sitemap count cap");
  assertContains(census, "canonicalMatches", "real canonical comparison");
  assertContains(census, "firstAttemptFailuresByCause", "recovered requests retain categorized first-attempt failure evidence");
  assertContains(census, "firstAttemptHttp5xx", "initial HTTP 5xx is separated from timeouts");
  assertContains(census, "firstAttemptTimeouts", "initial timeouts are reported separately");
  assertContains(census, "firstAttemptNetworkErrors", "initial network errors are reported separately");
  assertContains(census, "firstAttemptFailure,", "per-URL first failure evidence is retained");
  assertContains(census, "noindexPagesInSitemap", "live indexability gate");
  assertContains(census, "GITHUB_STEP_SUMMARY", "CI audit summary");
  assertNotContains(census, "GSC_OAUTH_REFRESH_TOKEN", "external public audit needs no private token");
  assertNotContains(census, "prisma", "public crawl must not mutate data");
  assertContains(workflow, "workflow_dispatch:", "on-demand rerun available");
  assertContains(workflow, "timeout-minutes: 15", "bounded job time");
  assertContains(workflow, "actions/upload-artifact@", "per-page result retained as evidence");
  assertContains(workflow, "contents: read", "GitHub token cannot write site or repo");
});

test("Power-SEO priority review runs real, bounded and opt-in technical diagnostics on the two Google follow-up URLs", () => {
  const page = source("src/app/admin/power-seo/page.tsx");
  assertContains(page, 'const priorityPaths = ["/nasil-calisir", "/yazarlar-icin/kurgu/roman"] as const;',
    "exactly two fixed public priority URLs");
  assertContains(page, 'activeTab === "genel" && params.kontrol === "oncelik"',
    "prioritized live scan only starts when the admin explicitly requests it");
  assertContains(page, 'for (const target of priorityPaths)',
    "priority targets are walked as a bounded list");
  assertContains(page, 'audit: await inspectLivePage(target)',
    "real HTML auditing is awaited sequentially, no parallel traffic burst");
  assertContains(page, 'function priorityFindings(path: string, audit: AuditResult)',
    "priority findings are derived from the actual live audit, not invented");
  assertContains(page, 'if (audit.statusCode !== 200)', "HTTP errors cannot be marked good");
  assertContains(page, 'if (canonical !== expected)', "canonical mismatch reported");
  assertContains(page, 'audit.robots', "robots meta used by priority checker");
  assertContains(page, 'response.headers.get("x-robots-tag")', "live HTTP indexing header read");
  assertContains(page, 'audit.xRobotsTag', "HTTP noindex must not be silently skipped");
  assertContains(page, 'audit.imageAltIssues', "alt text audit reused");
  assertContains(page, 'audit.schemaIssues.length', "schema validation reused");
  assertContains(page, 'Google indeks durumu ayrıca GSC ile değerlendirilir.',
    "technical checks must not claim that Google indexed a URL");
  assertContains(page, 'sekme=sayfa&yol=', "each result leads to the existing full audit");
  assertNotContains(page, 'submitSitemap(', "priority check does not submit sitemap");
  assertNotContains(page, 'indexing:publish', "priority check does not request indexing");
  assertNotContains(page, 'prisma.', "priority check does not write to database");
});

test("Power-SEO main HTML extraction excludes footer/nav and safely decodes visible content", () => {
  const content = mainTextFromHtml(
    '<nav>Site navigation</nav><main class="public-main">' +
      '<header><h1>Özgün inceleme metni</h1></header>' +
      '<nav>Nested navigation ignored</nav><aside>Sidebar ignored</aside>' +
      '<p>Tür &amp; biçim &#39;öğrenme&#39; notları.</p>' +
    '</main><footer>Footer must be excluded</footer>',
  );
  assert.match(content, /Özgün inceleme metni/u);
  assert.match(content, /Tür & biçim 'öğrenme' notları\./u);
  assert.doesNotMatch(content, /Nested navigation|Sidebar|Footer/u);
  assert.equal(mainTextFromHtml("<body><p>No semantic main</p></body>"), "");
});

test("Power-SEO content review finds genuine overlap but excludes template phrases repeated across four pages", () => {
  const sequence = (prefix, count) =>
    Array.from({ length: count }, (_, index) => prefix + index).join(" ");
  const shared = sequence("konuortak", 130);
  const first = shared + " " + sequence("yazarbir", 80);
  const second = shared + " " + sequence("yazariki", 80);
  const two = compareMainContent([
    { url: "https://ilkoku.com/a", mainText: first },
    { url: "https://ilkoku.com/b", mainText: second },
  ]);
  assert.equal(two.contentOverlapCandidates.length, 1, "significant distinct text overlap is reviewed");
  assert.equal(two.exactDuplicateMainBodies.length, 0, "related content is not declared an exact duplicate");
  const four = compareMainContent([
    { url: "https://ilkoku.com/a", mainText: first },
    { url: "https://ilkoku.com/b", mainText: second },
    { url: "https://ilkoku.com/c", mainText: shared + " " + sequence("yazaruc", 80) },
    { url: "https://ilkoku.com/d", mainText: shared + " " + sequence("yazardort", 80) },
  ]);
  assert.equal(four.contentOverlapCandidates.length, 0, "common 8-word template phrases do not trigger false duplicates");
  const exact = compareMainContent([
    { url: "https://ilkoku.com/a", mainText: first },
    { url: "https://ilkoku.com/b", mainText: first },
  ]);
  assert.equal(exact.exactDuplicateMainBodies.length, 1, "exact same main body is tracked");
});

test("Power-SEO inventory distinguishes missing alt attributes from deliberate empty alt", () => {
  const images = imageAltFromHtml(
    '<main><img src="/hero.webp" alt="Yazarın defteri" />' +
    '<img src="/ornament.webp" alt="" />' +
    '<img src="/hidden.webp" aria-hidden="true" />' +
    '<img src="/article.webp" />' +
    '<img src="/data.webp" data-alt="Not a real alt attribute" /></main>',
  );
  assert.equal(images.totalImages, 5);
  assert.equal(images.descriptiveAlt, 1);
  assert.equal(images.emptyAlt, 1, "intentional empty alt is not called an error");
  assert.equal(images.missingAltAttribute, 3);
  assert.equal(images.missingAltExplicitlyDecorative, 1);
  assert.equal(images.missingAltNeedsReview, 2);
  assert.deepEqual(images.samples, ["/article.webp", "/data.webp"]);
});

test("Power-SEO reads JSON-LD arrays and @graph without inventing schema requirements", () => {
  const values = [
    { "@context": "https://schema.org", "@type": "Article", headline: "Okuma eğitimi" },
    { "@context": "https://schema.org", "@graph": [{
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: "https://ilkoku.com/" },
        { "@type": "ListItem", position: 2, name: "Okurlar İçin", item: "https://ilkoku.com/okurlar-icin" },
        { "@type": "ListItem", position: 3, name: "Okuma eğitimi" },
      ],
    }] },
  ];
  const html = '<script type="application/ld+json">' + JSON.stringify(values) +
    '</script><script type="application/ld+json">not json</script>';
  const parsed = structuredDataFromHtml(html);
  assert.equal(parsed.scriptCount, 2);
  assert.equal(parsed.nodes, 2);
  assert.equal(parsed.types.Article, 1);
  assert.equal(parsed.types.BreadcrumbList, 1);
  assert.equal(parsed.parseErrors.length, 1);
  const page = "https://ilkoku.com/okurlar-icin/ornek";
  const urls = new Set(["https://ilkoku.com", "https://ilkoku.com/okurlar-icin", page]);
  const checked = inspectBreadcrumbHierarchy(parsed, page, urls);
  assert.equal(checked.issues.length, 0, "last breadcrumb may omit item and inherit page URL");
  assert.equal(checked.chains[0][2].url, page);
  const none = structuredDataFromHtml("<main>No supported schema</main>");
  assert.equal(none.scriptCount, 0, "a page without schema is reported, not automatically failed");
});

test("Power-SEO breadcrumb review catches mismatched targets and invalid ordering", () => {
  const page = "https://ilkoku.com/yazarlar-icin/kurgu/roman";
  const known = new Set(["https://ilkoku.com", "https://ilkoku.com/yazarlar-icin", page]);
  const schema = {
    breadcrumbs: [[
      { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: "https://ilkoku.com/" },
      { "@type": "ListItem", position: 4, name: "Kurgu", item: "https://ilkoku.com/olmayan-ebeveyn" },
      { "@type": "ListItem", position: 3, name: "Roman", item: "https://ilkoku.com/yanlis" },
    ]],
  };
  const findings = inspectBreadcrumbHierarchy(schema, page, known).issues.map((x) => x.problem);
  assert.ok(findings.includes("invalid-list-item-type-or-position"));
  assert.ok(findings.includes("breadcrumb-target-not-in-public-sitemap"));
  assert.ok(findings.filter((issue) => issue === "breadcrumb-target-not-in-public-sitemap").length === 2);
  const external = inspectBreadcrumbHierarchy({
    breadcrumbs: [[
      { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: "https://not-ilkoku.example/" },
      { "@type": "ListItem", position: 2, name: "Roman", item: page },
    ]],
  }, page, known);
  assert.ok(external.issues.some((item) => item.problem === "off-origin-or-invalid-target"));
  // Google's supported structure permits multiple trails and a final ancestor.
  const alternate = inspectBreadcrumbHierarchy({
    breadcrumbs: [
      [
        { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: "https://ilkoku.com/" },
        { "@type": "ListItem", position: 2, name: "Yazarlar İçin", item: "https://ilkoku.com/yazarlar-icin" },
      ],
      [
        { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: "https://ilkoku.com/" },
        { "@type": "ListItem", position: 2, name: "Roman", item: page },
      ],
    ],
  }, page, known);
  assert.deepEqual(alternate.issues, [], "multiple trails and a final ancestor are permitted");
});

test("Power-SEO read-only live sitemap census measures per-page meta descriptions and duplicate review signals", () => {
  const census = source("scripts/power-seo-live-census.mjs");
  assertContains(census, 'function descriptionFromHtml(html)', "extract actual HTML meta description");
  assertContains(census, 'attribute(tag, "name").toLowerCase() === "description"', "use named meta description tag");
  assertContains(census, 'description = ok ? descriptionFromHtml(body) : ""', "only trust successful HTML");
  assertContains(census, 'function comparableDescription(value)', "normalize Unicode Turkish text");
  assertContains(census, 'function descriptionSimilarity(a, b)', "near duplicates are review-only, not declared errors");
  assertContains(census, 'duplicateDescriptions', "exact duplicate groups recorded with affected URLs");
  assertContains(census, 'nearDuplicateDescriptions', "near duplicate pairs recorded with affected URLs");
  assertContains(census, 'descriptionReview', "missing, short and long description review items captured");
  assertContains(census, 'descriptionsMissing:', "absence is reported honestly");
  assertContains(census, 'descriptionsOver180Review:', "longer content is only a review signal");
  assertContains(census, 'not Google indexing requirements or penalties', "avoid claiming indexing effect");
  assertContains(census, 'const CONCURRENCY = 2', "bounded requests retained");
  assertNotContains(census, 'indexing:publish', "no Google indexing submissions");
  assertNotContains(census, 'prisma.', "read-only without DB mutations");
});

test("Power-SEO title audit reports exact Turkish-case duplicates, not close but different titles", async () => {
  const { duplicateTitleGroups } = await import("./power-seo-live-census.mjs");
  const grouped = duplicateTitleGroups([
    { url: "https://ilkoku.com/a", title: "Roman Nasıl Yazılır? | İlkOku" },
    { url: "https://ilkoku.com/b", title: "roman nasıl yazılır?  | ilkoku" },
    { url: "https://ilkoku.com/c", title: "Roman Nasıl Yazılır? — İlkOku" },
    { url: "https://ilkoku.com/d", title: "" },
  ]);
  assert.equal(grouped.length, 1, "only exact normalized titles count");
  assert.equal(grouped[0].count, 2);
  assert.deepEqual(grouped[0].urls, ["https://ilkoku.com/a", "https://ilkoku.com/b"]);
  const sourceText = source("scripts/power-seo-live-census.mjs");
  for (const field of ["titlesPresent:", "titlesMissing:", "duplicateTitleGroups:", "robotsMetaMissingReview:", "robotsNoFollowReview:", "redirectedSitemapUrls:"]) {
    assertContains(sourceText, field, "live all-page audit observable " + field);
  }
  assertContains(sourceText, "duplicateTitles, descriptionReview", "review groups in saved JSON evidence");
});

test("Power-SEO fullsite API scans only authenticated sitemap batches without modifying SEO", () => {
  const api = source("src/app/api/admin/power-seo/scan/route.ts");
  const page = source("src/app/admin/power-seo/page.tsx");
  const full = source("src/app/admin/power-seo/FullSiteLinkAudit.tsx");
  assertContains(api, 'user.role !== "admin"', "admin permission enforced for JSON endpoint");
  assertContains(api, "const BATCH_SIZE = 4", "bounded batch");
  assertContains(api, "const MAX_URLS = 400", "sitewide safety cap");
  assertContains(api, 'redirect: "manual"', "no offsite redirect following");
  assertContains(api, 'const ORIGIN = "https://ilkoku.com"', "fixed target origin");
  assertContains(api, "AbortSignal.timeout(", "requests have timeouts");
  assertContains(api, '"Cache-Control": "private, no-store"', "sensitive admin reports never shared-cache");
  assertContains(api, 'getCurrentUser()', "session enforced inside API not only layout");
  assertContains(api, 'response.status !== 200', "only successful HTML accepted");
  assertNotContains(api, "prisma", "no writes or CMS coupling");
  assertNotContains(api, "axios", "no external crawler");
  assertContains(full, 'import { analyzeLinkEquity, buildLinkGraph, findOrphanPages, suggestLinks }', "real link-analysis engine");
  assertContains(full, "pages.length !== urls.length", "completeness check before orphan reporting");
  assertContains(full, "summary.complete", "explicit true completeness gate");
  assertContains(full, "Baştan tara", "human-only crawl trigger");
  assertContains(full, "JSON raporunu al", "report export");
  assertContains(full, "stopRef.current = true", "user stop control");
  assertContains(page, 'scanMode === "full-links" ? <FullSiteLinkAudit />', "isolated panel route");
  assertContains(page, 'href="/sistem-yonetimi/power-seo?sekme=tarama&mod=full-links"', "important audit is directly navigable");
  assertNotContains(page, "generateMetadata(", "no public SEO rewrites");
  assertNotContains(full, "fetch('/sitemap.xml')", "scan remains server-authorized");
});

test("Power-SEO distinguishes off-sitemap references from HTTP-verified broken links", () => {
  const panel = source("src/app/admin/power-seo/FullSiteLinkAudit.tsx");
  const api = source("src/app/api/admin/power-seo/verify-links/route.ts");
  assertContains(panel, "offSitemapTargets:", "off-sitemap inventory included in report");
  assertContains(panel, "httpVerificationComplete:", "partial verification must never be marked complete");
  assertContains(panel, "email-protection", "Cloudflare obfuscation is a separate category");
  assertContains(panel, "HTTP 404/410 ile doğrulanmış kırık hedef", "broken link must have actual HTTP evidence");
  assertContains(panel, "onClick={() => void verifyOffSitemap()}", "opt-in verification only");
  assertContains(panel, "Sitemap dışı hedefleri HTTP ile doğrula", "manual verifier visible");
  assertContains(panel, "if (body.halted)", "client stops on edge block");
  assertContains(api, "getCurrentUser()", "server-side session required");
  assertContains(api, 'user.role !== "admin"', "no non-admin verification");
  assertContains(api, 'browserOrigin?.origin === ORIGIN', "same origin CSRF boundary");
  assertContains(api, 'request.headers.get("sec-fetch-site") === "cross-site"', "reject cross-site requests");
  assertContains(api, 'const MAX_BATCH = 4', "four URL maximum per request");
  assertContains(api, 'const HTTP_TIMEOUT_MS = 6500', "bounded HTTP timeout");
  assertContains(api, 'redirect: "manual"', "never follow redirects to login/other hosts");
  assertContains(api, 'if (status === 404 || status === 410) outcome = "missing"', "only 404/410 are declared missing");
  assertContains(api, 'if (pair.some((row) => row.status === 403 || row.status === 429)) break', "WAF and rate-limit circuit breaker");
  assertContains(api, 'raw.startsWith(prefix)', "do not fetch private application routes");
  assertContains(api, '"Cache-Control": "private, no-store"', "private HTTP verification report");
  assertNotContains(api, "prisma", "HTTP check must not mutate database");
  assertNotContains(api, "indexing.googleapis.com", "never request indexing");
  assertNotContains(api, "console.log", "never leak URL or session secrets to server logs");
});

test("Power-SEO reuses a completed JSON report only after live sitemap integrity check", () => {
  const full = source("src/app/admin/power-seo/FullSiteLinkAudit.tsx");
  assertContains(full, "async function importPreviousReport(file: File | undefined)", "explicit user-selected JSON import");
  assertContains(full, "await file.text()", "read local JSON without server upload");
  assertContains(full, 'report.site !== ORIGIN', "prevent cross-site import");
  assertContains(full, 'report.complete !== true', "partial reports rejected");
  assertContains(full, 'report.scannedUrls !== expected', "only full census reports accepted");
  assertContains(full, 'report.pages.length !== expected', "all page rows required");
  assertContains(full, 'report.sitemapFingerprint', "content fingerprint presence checked");
  assertContains(full, '"/api/admin/power-seo/scan?offset=0"', "single live four-URL batch checks sitemap fingerprint");
  assertContains(full, 'live.fingerprint !== report.sitemapFingerprint', "stale report must not bypass current sitemap");
  assertContains(full, 'setComplete(true)', "validated report becomes visible without full scan");
  assertContains(full, 'sourceMeasuredAt || new Date().toISOString()', "original measurement date preserved");
  assertContains(full, 'type="file" accept=".json,application/json"', "manual local upload UI");
  assertContains(full, 'void importPreviousReport(file)', "file input really wired");
  assertNotContains(full, 'fetch("/api/admin/power-seo/upload"', "no server-side storage of personal report");
});

test("Power-SEO external credentials are not displayed or misrepresented as live API success", () => {
  const connections = source("src/app/admin/power-seo/PowerSeoConnections.tsx");
  const dashboard = source("src/app/admin/power-seo/page.tsx");
  assertContains(connections, 'process.env[name]?.trim()', "readiness checks use process env presence only");
  assertContains(connections, "API doğrulanmadı", "no invented connectivity success");
  assertContains(connections, "Yetkilendirme gerekli", "missing credentials explicitly named");
  assertContains(connections, "GSC_OAUTH_REFRESH_TOKEN", "reuse existing GSC OAuth credentials");
  assertNotContains(connections, "console.log", "never log secret material");
  assertNotContains(connections, "JSON.stringify(process.env)", "never serialize server env");
  assertContains(dashboard, "<PowerSeoConnections />", "readiness visible to administrator");
});

test("Power-SEO AI and Meta previews are read-only and operate without model secrets", async () => {
  const page = source("src/app/admin/power-seo/page.tsx");
  assertContains(page, 'from "@power-seo/ai"', "real upstream AI prompt module");
  assertContains(page, 'from "@power-seo/meta"', "real upstream Next metadata module");
  assertContains(page, "buildTitlePrompt({ content: excerpt", "real content excerpt");
  assertContains(page, "buildMetaDescriptionPrompt({ title, content: excerpt", "real description prompt");
  assertContains(page, "createMetadata({ title, description, canonical })", "metadata draft only");
  assertContains(page, "Yapay zekâ öneri istemleri", "visible preview");
  assertNotContains(page, "OPENAI_API_KEY", "no API secret in presentation");
  assertNotContains(page, "fetch('https://api.openai.com", "no automatic AI request");
  const [{ buildTitlePrompt, buildMetaDescriptionPrompt }, { createMetadata }] = await Promise.all([
    import("@power-seo/ai"), import("@power-seo/meta")
  ]);
  const p = buildTitlePrompt({ content: "Türkçe öykü yazma rehberi", tone: "Turkish" });
  assert.ok(p.user.includes("Türkçe öykü"));
  const d = buildMetaDescriptionPrompt({ title: "Öykü rehberi", content: "Yazma rehberi" });
  assert.ok(d.user.includes("Öykü rehberi"));
  const m = createMetadata({ title: "Öykü rehberi", canonical: "https://ilkoku.com/yazarlar-icin" });
  assert.equal(m.title, "Öykü rehberi");
  assert.equal(m.alternates?.canonical, "https://ilkoku.com/yazarlar-icin");
});


test("public reader and editor CMS visuals deliver responsive optimized images without modifying source media", () => {
  const reader = source("src/components/content/ReaderEducationPage.tsx");
  const editor = source("src/components/content/EditorEducationShell.tsx");
  const media = source("src/app/api/media/[id]/route.ts");
  const next = source("next.config.ts");
  const canary = source(".github/workflows/seo-cms-image-optimization-canary.yml");

  assertNotContains(reader, "unoptimized", "reader public images must not bypass Next image optimizer");
  assertNotContains(editor, "unoptimized", "editor public sidebar image must not bypass Next image optimizer");
  assertContains(reader, 'sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 960px"', "reader images choose responsive widths");
  assertContains(editor, 'sizes="230px"', "editor sidebar image uses its actual narrow viewport width");
  assertContains(reader, "quality={75}", "reader images use a configured optimizer quality");
  assertContains(editor, "quality={75}", "editor images use a configured optimizer quality");
  assertContains(next, "qualities: [45, 60, 75]", "75 is allowed by Next image optimizer");
  assertContains(media, 'Cache-Control', "original CMS media endpoint and caching stay available");
  assertContains(canary, "src/components/content/ReaderEducationPage.tsx", "live optimizer canary covers reader delivery");
  assertContains(canary, "src/components/content/EditorEducationShell.tsx", "live optimizer canary covers editor delivery");
});

test("Power-SEO honors published Book Index routes and labels uncertain audit heuristics", () => {
  const parity = source("scripts/seo-sitemap-data-parity.mjs");
  const page = source("src/app/admin/power-seo/page.tsx");
  assertContains(parity, "publicBookIndexUrlsInXml", "Book Index entries are counted, not rejected");
  assertNotContains(parity, "gatedRouteLeakCount", "retired noindex launch gate must not flag public Book Index");
  assertNotContains(parity, "unexpectedWorks.length || gated.length", "DB parity must compare actual works and CMS only");
  assertContains(page, "const canonicalMatches =", "canonical warning cross-checked with independent HTML");
  assertContains(page, "const oneH1 =", "H1 warning cross-checked with independently parsed headings");
  assertContains(page, "const reliableRules =", "do not display contradictory library warnings");
  assertContains(page, 'const isTurkishPage =', "English-only lexical scoring gated by document language");
  assertContains(page, "Ham paket puanı", "raw library score not called validated technical SEO score");
  assertContains(page, "imageAltIssues,", "missing alt attribute count separated from library review suggestions");
  assertContains(page, "imageReviewSignals: imageAudit.issues.length", "image heuristic retained as human review only");
  assertContains(page, "Yalnız doğrulanmış yayın/güncelleme tarihi varsa", "schema must not invent publication dates");
});

test("Power-SEO full sitemap link graph is factual, read-only and bounded to its cohort", async () => {
  const { internalLinksFromHtml, buildInternalLinkReview } = await import("./power-seo-live-census.mjs");
  const links = internalLinksFromHtml(
    '<a href="/rehber?utm_source=test#one">Guide</a>' +
    '<a href="https://ilkoku.com/rehber#two">Repeated guide</a>' +
    '<a href="/yazar">Private area</a>' +
    '<a href="mailto:hello@example.com">Email</a>' +
    '<a href="https://example.com/article">External</a>',
    "https://ilkoku.com/",
  );
  assert.deepEqual(links, ["https://ilkoku.com/rehber", "https://ilkoku.com/yazar"]);
  const cohort = new Set([
    "https://ilkoku.com",
    "https://ilkoku.com/rehber",
    "https://ilkoku.com/yeni-cikanlar",
  ]);
  const review = buildInternalLinkReview([
    { url: "https://ilkoku.com/", internalLinks: links },
    { url: "https://ilkoku.com/rehber", internalLinks: ["https://ilkoku.com"] },
    { url: "https://ilkoku.com/yeni-cikanlar", internalLinks: [] },
  ], cohort);
  assert.equal(review.scannedPages, 3);
  assert.equal(review.internalEdges, 2);
  assert.deepEqual(review.noIncomingCandidates, ["https://ilkoku.com/yeni-cikanlar"]);
  assert.deepEqual(review.lowIncomingCandidates, [{
    url: "https://ilkoku.com/rehber", sourcePages: 1, classification: "manual-link-review-only",
  }]);
  assert.equal(review.offSitemapTargets.length, 1);
  assert.equal(review.offSitemapTargets[0].url, "https://ilkoku.com/yazar");
  assert.equal(review.offSitemapTargets[0].classification, "manual-review-only");
  assert.match(review.scope, /not confirmed orphan pages/u);
  const selfOnly = buildInternalLinkReview([
    { url: "https://ilkoku.com/", internalLinks: ["https://ilkoku.com"] },
    { url: "https://ilkoku.com/yalniz", internalLinks: ["https://ilkoku.com/yalniz"] },
  ], new Set(["https://ilkoku.com", "https://ilkoku.com/yalniz"]));
  assert.equal(selfOnly.internalEdges, 2, "self-links remain factual graph edges");
  assert.deepEqual(selfOnly.noIncomingCandidates, ["https://ilkoku.com/yalniz"],
    "a self-link must not conceal a page with zero incoming sources");
  assert.deepEqual(selfOnly.lowIncomingCandidates, []);
  assertContains(source("scripts/power-seo-live-census.mjs"), "sitemapLowIncomingLinkCandidates:",
    "daily report must expose low-incoming page count");
});


test("Power-SEO census counts real HTML H1s without changing publication policy", async () => {
  const { h1CountFromHtml } = await import("./power-seo-live-census.mjs");
  assert.equal(h1CountFromHtml("<h1>Birinci</h1>"), 1);
  assert.equal(h1CountFromHtml("<H1 class='title'>Başlık</H1><h1 id='second'>İkinci</h1>"), 2);
  assert.equal(h1CountFromHtml("<h2>Alt başlık</h2><p>Metin</p>"), 0);
  const census = source("scripts/power-seo-live-census.mjs");
  assertContains(census, "pagesWithOneH1:", "full census reports factual one-H1 pages");
  assertContains(census, "pagesWithoutH1:", "missing H1 pages are observable");
  assertContains(census, "pagesWithMultipleH1:", "multiple H1 pages are observable");
  assertContains(census, "h1Review, duplicateTitles, descriptionReview,", "per-page H1 review is in artifact");
  assertContains(census, 'classification: "manual-technical-review"', "no invented Google indexing penalty");
});


test("Power-SEO distinguishes actual HTML facts from English-first editorial audit claims", () => {
  const page = source("src/app/admin/power-seo/page.tsx");
  assertContains(page, '/^(?:single h1|heading structure)$/i', "both upstream H1 rule titles reconciled with observed H1");
  assertContains(page, "schemaCount > 0 && /^structured data$/i", "upstream missing-schema finding cannot contradict parsed JSON-LD");
  assertContains(page, "const advisoryRules = reliableRules.filter(", "editorial package rules are separated");
  assertContains(page, "const technicalRules = reliableRules.filter(", "technical findings retain their own list");
  assertContains(page, "advisoryRules: advisoryRules.map(", "advisory results are returned independently");
  assertContains(page, "Doğrulanmış teknik denetim bulguları", "technical findings remain visible");
  assertContains(page, "Editoryal inceleme önerileri (Google indeksleme hatası değil)", "English editorial suggestions not shown as Google error");
  assertContains(page, "audit.rules.filter((r) => r.severity !== \"pass\")", "technical failures remain visible");
  assertContains(page, "if (oneH1 &&", "H1 correction is conditional on actual count");
  assertContains(page, "if (schemaCount > 0", "schema correction is conditional on observed schema");
  assertContains(page, "imageAltIssues === 0 && /^(?:image alt text|image alt attributes)$/i", "both upstream alt rule titles cross-check actual img attributes");
  assertContains(page, '"external links"', "unverified outbound-link suggestions are not technical failures");
  assertContains(page, '"people also ask coverage"', "English PAA heuristics remain editorial review only");
});


test("public Book Index metadata descriptions are unique, factual and within review length", () => {
  const routes = [
    "src/app/en-cok-satanlar/page.tsx",
    "src/app/en-cok-satanlar/turkiye/page.tsx",
    "src/app/en-cok-satanlar/dunya/page.tsx",
  ];
  const descriptions = routes.map((route) => {
    const content = source(route);
    const match = /const description\s*=\s*"([^"\n]+)";/u.exec(content);
    assert.ok(match, route + ": metadata description is present");
    assertContains(content, "description,", route + ": metadata uses observed description");
    assert.ok(match[1].length >= 80 && match[1].length <= 180,
      route + ": meta description needs manual review if outside the 80–180 character band");
    return match[1];
  });
  assert.equal(new Set(descriptions).size, routes.length,
    "overview, Turkey and global ranking pages need distinct factual descriptions");
});
test("Power-SEO verifies dynamic public links without accessing protected reader or admin routes", async () => {
  const { publicDynamicOffSitemapKind, verifyPublicDynamicOffSitemapLinks } =
    await import("./power-seo-live-census.mjs");
  const allowed = [
    ["https://ilkoku.com/kitap/demo-ikinci-bakis", "book"],
    ["https://ilkoku.com/kitap/demo-ikinci-bakis/pasaport", "passport"],
    ["https://ilkoku.com/yazarlar/iko-u-2026-000014", "author"],
    ["https://ilkoku.com/turler/tez", "genre"],
  ];
  for (const [url, kind] of allowed) assert.equal(publicDynamicOffSitemapKind(url), kind);
  for (const url of [
    "https://ilkoku.com/oku/kitap/kapak", "https://ilkoku.com/hesabim",
    "https://ilkoku.com/editor/talepler", "https://ilkoku.com/api/private",
    "https://ilkoku.com/giris", "https://elsewhere.example/kitap/test",
    "https://ilkoku.com/kitap/test?from=private", "javascript:alert(1)",
  ]) assert.equal(publicDynamicOffSitemapKind(url), null, "private/unsafe path excluded: " + url);
  const accessed = [];
  const report = await verifyPublicDynamicOffSitemapLinks({
    offSitemapTargets: [
      ...allowed.map(([url]) => ({ url })),
      { url: "https://ilkoku.com/hesabim" },
    ],
  }, {
    inspectPage: async (url) => {
      accessed.push(url);
      return {
        status: 200, ok: true, canonical: url, canonicalMatches: true,
        robots: url.endsWith("/pasaport") ? "noindex, follow" : "index, follow",
        title: "Örnek sayfa",
      };
    },
    pause: async () => {},
  });
  assert.equal(report.candidates, 4);
  assert.equal(report.checked, 4);
  assert.deepEqual(accessed.sort(), allowed.map(([url]) => url).sort());
  assert.equal(report.results.filter((p) => p.kind === "passport" && p.robots.includes("noindex")).length, 1);
  const census = source("scripts/power-seo-live-census.mjs");
  assertContains(census, "dynamicPublicHttpMissing:", "verified 404/410 evidence count");
  assertContains(census, "dynamicPublicHttpIndexableCanonicalReview:", "canonicals of indexable pages reviewed separately");
  assertContains(census, "offSitemapHttp, dynamicPublicHttp", "raw per-page HTTP proof kept in JSON artifact");
});

test("Power-SEO safely verifies only public off-sitemap HTTP targets without probing protected pages", async () => {
  assert.equal(publicOffSitemapPath("https://ilkoku.com/giris"), "/giris");
  assert.equal(publicOffSitemapPath("https://ilkoku.com/kitap/demo-kayip-harfler"), "/kitap/demo-kayip-harfler");
  for (const unsafe of [
    "https://evil.example/giris",
    "https://ilkoku.com/hesabim",
    "https://ilkoku.com/editor/talepler",
    "https://ilkoku.com/oku/public-test/kapak",
    "https://ilkoku.com/kitap/demo-kayip-harfler/pasaport",
    "https://ilkoku.com/sistem-yonetimi/power-seo",
    "https://ilkoku.com/giris?sonraki=%2Fhesabim",
    "javascript:alert(1)",
  ]) assert.equal(publicOffSitemapPath(unsafe), null, "never request private or unsafe URL: " + unsafe);

  const candidateUrls = [
    "https://ilkoku.com/giris",
    "https://ilkoku.com/editorler",
    "https://ilkoku.com/kitap/demo-kayip-harfler",
    "https://ilkoku.com/hesabim",
    "https://ilkoku.com/editor/talepler",
  ];
  const calls = [];
  const report = await verifyPublicOffSitemapLinks({
    offSitemapTargets: candidateUrls.map((url) => ({ url, sourcePages: 1 })),
  }, {
    requester: async (url, request) => {
      calls.push(url);
      assert.equal(request.redirect, "manual", "no redirect following");
      assert.equal(request.method, "GET");
      assert.equal(request.headers.Accept, "text/html");
      const status = url.endsWith("/editorler") ? 302
        : url.endsWith("/demo-kayip-harfler") ? 404 : 200;
      return {
        status,
        headers: new Headers(status === 302 ? { location: "/giris?sonraki=%2Feditorler" } : {}),
        body: { cancel: async () => {} },
      };
    },
    pause: async () => {},
  });
  assert.equal(calls.length, 3, "private routes must never be requested");
  assert.equal(report.publicCandidates, 3);
  assert.equal(report.checked, 3);
  assert.equal(report.skippedPrivateOrOther, 2);
  assert.equal(report.halted, false);
  assert.deepEqual(report.results.map((x) => x.outcome), ["reachable", "redirect", "missing"]);
  assert.equal(report.results[1].redirectTo, "/giris", "redirect target is sanitized");

  const stoppedCalls = [];
  const stopped = await verifyPublicOffSitemapLinks({
    offSitemapTargets: candidateUrls.slice(0, 3).map((url) => ({ url, sourcePages: 1 })),
  }, {
    requester: async (url) => {
      stoppedCalls.push(url);
      return { status: 403, headers: new Headers(), body: { cancel: async () => {} } };
    },
    pause: async () => {},
  });
  assert.equal(stopped.halted, true);
  assert.equal(stopped.checked, 1);
  assert.equal(stoppedCalls.length, 1, "WAF 403 must circuit-break all subsequent requests");
});


test("public social images resolve to an actual branded asset", () => {
  const config = source("next.config.ts");
  assertContains(config, 'source: "/opengraph-image"', "legacy OG image URL has a route");
  assertContains(config, 'destination: "/og/ilkoku-social-selected-2026.webp"', "legacy OG image serves existing image");
  for (const path of [
    "src/app/editorler/page.tsx",
    "src/app/eserler/yeni/page.tsx",
    "src/app/eserler/guncellenen/page.tsx",
    "src/app/turler/page.tsx",
    "src/app/site-haritasi/page.tsx",
    "src/app/yazarlar/page.tsx",
    "src/app/iletisim/page.tsx",
    "src/app/yardim/page.tsx"
]) {
    const page = source(path);
    assert.ok(!page.includes('"/opengraph-image"'), `${path} must not link to obsolete OG URL`);
    assertContains(page, '"/og/ilkoku-social-selected-2026.webp"', `${path} references published OG image`);
  }
});

test("sitewide crawlability census detects menu buttons and invalid hrefs from initial HTML", () => {
  const healthy = [
    '<header class="public-site-header">',
    '<nav class="public-site-header__navigation">',
    '<a class="public-site-header__menu-trigger" href="/yazarlar-icin">Yazar</a>',
    '<a class="public-site-header__menu-trigger" href="/okurlar-icin">Okur</a>',
    '</nav></header>',
  ].join("");
  const good = publicHeaderMenuLinksFromHtml(healthy);
  assert.equal(good.hasHeader, true);
  assert.equal(good.realMenuLinks, 2);
  assert.equal(good.nonLinkTriggers, 0);
  assert.equal(good.invalidMenuHrefs, 0);
  assert.deepEqual(good.targets, ["https://ilkoku.com/yazarlar-icin", "https://ilkoku.com/okurlar-icin"]);

  const broken = healthy.replace(
    '<a class="public-site-header__menu-trigger" href="/okurlar-icin">Okur</a>',
    '<button class="public-site-header__menu-trigger">Okur</button>' +
    '<a class="public-site-header__menu-trigger" href="javascript:alert(1)">Bad</a>',
  );
  const findings = publicHeaderMenuLinksFromHtml(broken);
  assert.equal(findings.realMenuLinks, 1);
  assert.equal(findings.nonLinkTriggers, 1);
  assert.equal(findings.invalidMenuHrefs, 1);
  assert.equal(publicHeaderMenuLinksFromHtml("<main>Indexable page without shared header</main>").hasHeader, false);
});

test("sitewide crawlability measures homepage reachability, not only incoming-link counts", () => {
  const origin = "https://ilkoku.com";
  const home = origin;
  const writer = origin + "/yazarlar-icin";
  const kurgu = origin + "/yazarlar-icin/kurgu";
  const roman = origin + "/yazarlar-icin/kurgu/roman";
  const island = origin + "/iletisim";
  const urls = new Set([home, writer, kurgu, roman, island]);
  const pages = [
    { url: origin + "/", internalLinks: [writer] },
    { url: writer, internalLinks: [kurgu] },
    { url: kurgu, internalLinks: [roman] },
    { url: roman, internalLinks: [home] },
    { url: island, internalLinks: [island] },
  ];
  const reachability = buildHomeReachability(pages, urls);
  assert.equal(reachability.reachableCount, 4);
  assert.equal(reachability.sitemapUrlCount, 5);
  assert.deepEqual(reachability.unreachable, [island]);
  assert.equal(reachability.maxDepth, 3);
  assert.deepEqual(reachability.depthHistogram, { 0: 1, 1: 1, 2: 1, 3: 1 });
});

test("all-page census actually gates broken shared header and unreachable sitemap destinations", () => {
  const census = source("scripts/power-seo-live-census.mjs");
  assertContains(census, "headerMenu = ok ? publicHeaderMenuLinksFromHtml(body)", "live HTML header audit");
  assertContains(census, "homeReachability = buildHomeReachability(validPages, siteUrls)", "real sitemap graph crawl");
  assertContains(census, "summary.homepageUnreachableSitemapUrls", "fail when public pages cannot be reached from root");
  assertContains(census, "summary.pagesWithHeaderNavigationProblems", "fail when native menu links disappear");
  const header = source("src/components/layout/PublicHeaderNavigation.tsx");
  assert.equal(header.split("href={menuLandingHref(menu)}").length - 1, 2,
    "Both desktop and mobile main menus must be real href links");
});

test("sitemap explicitly covers live public work discovery without adding demo author pages", () => {
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const library = source("src/features/public-discovery/library.ts");
  const genrePage = source("src/app/turler/[slug]/page.tsx");

  assertContains(sitemap, '["yeni", "guncellenen"] as const', "two self-canonical work lists");
  assertContains(sitemap, "getPublicGenres()", "public genre inventory uses publication policy");
  assertContains(sitemap, "searchEligibleGenreSlugs", "search eligible genre slugs derived from indexable works");
  assertContains(sitemap, ".filter((genre) => searchEligibleGenreSlugs.has(genre.slug))", "test-only genre pages excluded from sitemap");
  assertContains(sitemap, 'url: `${baseUrl}/turler/${genre.slug}`', "canonical genre sitemap paths");
  assertContains(library, "const publicWorkBaseWhere", "author and work eligibility");
  assertContains(library, "getSearchIndexEligibleGenreSlugs = cache(", "request-local indexable genre lookup");
  assertContains(library, "isSearchIndexExcludedPublicWorkSlug(work.slug)", "test and demo works cannot support a search genre");
  assertContains(library, "prisma.work.findMany({", "genre eligibility uses a proven public work read path");
  assertContains(genrePage, "eligibleGenreSlugs?.has(genre.slug)", "test-only genres are served to users but noindexed");
  assertContains(genrePage, "catch (error)", "optional SEO query failure never takes genre routes offline");
  const productionSmoke = source(".github/workflows/production-smoke.yml");
  assertContains(productionSmoke, 'if ! grep -Fq \'<loc>https://ilkoku.com/turler/distopya</loc>\'', "site smoke verifies noindex when QA genre is absent from sitemap");
  assertContains(productionSmoke, "PASS: sitemap-excluded QA-only genre remains browseable with noindex", "live smoke proves the QA genre route remains public without indexing");
  assertContains(library, "const slug = label ? publicTaxonomySlug(label) : \"\"", "genre normalization");
  assertContains(genrePage, 'const canonical = `/turler/${genre.slug}`', "genre canonical parity");
  assertNotContains(sitemap, "/yazarlar/${author.", "no indiscriminate demo author publication");
});

test("schema.org warning regression keeps valid Article and Person properties", () => {
  for (const file of [
    "src/components/content/BatchedEducationGuidePage.tsx",
    "src/components/content/EditorEducationStructuredData.tsx",
    "src/app/yazarlar-icin/kurgu/oyku/page.tsx",
  ]) {
    const content = source(file);
    assertContains(content, '"@type": "Article"', file + " still emits Article");
    assertNotContains(content, "      reviewedBy: {", file + " must omit invalid Article reviewedBy");
  }

  const authorPage = source("src/app/yazarlar/[publicId]/page.tsx");
  assertContains(authorPage, '"@type": "Person"', "author profile remains a Person");
  assertNotContains(authorPage, "        workExample:", "invalid Person workExample property removed");
  assertContains(authorPage, 'const bookHref = `/kitap/${work.slug}?from=', "public book links remain accessible");
});

test("public genre and author social cards include a real image", () => {
  for (const path of ["src/app/turler/[slug]/page.tsx", "src/app/yazarlar/[publicId]/page.tsx"]) {
    const sourceText = source(path);
    assertContains(sourceText, 'import { publicBrandSocialImage } from "@/lib/public-brand";', path + " must reuse approved image");
    assertContains(sourceText, "images: [{ url: publicBrandSocialImage, alt: title }]", path + " Open Graph preview");
    assertContains(sourceText, "images: [publicBrandSocialImage]", path + " Twitter preview");
  }
});

test("real author profiles enter sitemap only with search-eligible public books", () => {
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const author = source("src/app/yazarlar/[publicId]/page.tsx");
  const exclusion = source("src/lib/public-content-safety.ts");

  assertContains(sitemap, "const searchEligibleWorks = works.filter", "use book-level index exclusion");
  assertContains(sitemap, "searchEligibleWorks.map((work) => work.author.publicId)", "author IDs from eligible books");
  assertContains(sitemap, "...searchEligibleAuthors.map((publicId)", "approved author discovery URLs");
  assertContains(sitemap, 'url: `$'+'{baseUrl}/yazarlar/$'+'{publicId}`', "self-canonical author paths");
  assertContains(author, "const hasIndexableWorks = author.works.some", "author has at least one public indexable book");
  assertContains(author, "robots: { index: hasIndexableWorks, follow: true }", "demo-only authors stay public and noindex");
  assertContains(exclusion, '"demo-"', "demo publication exclusion remains");
});

test("Ahrefs historical literary-novel 404 redirects only to healthy canonical genre", () => {
  const nextConfig = source("next.config.ts");
  assertContains(nextConfig,
    'source: "/turler/edeb-roman",\n        destination: "/turler/roman",\n        permanent: true,',
    "obsolete literary-novel alias redirects permanently to the live indexable Roman page");
  assertNotContains(nextConfig,
    'source: "/turler/:slug"',
    "do not rewrite unknown genre pages or artificially hide genuine 404s");
  assertNotContains(nextConfig,
    'destination: "/turler/genc-yetiskin"',
    "do not redirect into a currently unavailable genre destination");
  assertNotContains(nextConfig,
    'destination: "/turler/tarihi-roman"',
    "do not redirect into a currently unavailable historical category");
});


test("historical genre redirect HTTP probe follows redirect and expects target 200", () => {
  const config = source("next.config.ts");
  const workflow = source(".github/workflows/seo-lcp-edge-origin-timing.yml");
  assertContains(config, 'source: "/turler/edeb-roman"', "legacy genre redirect source");
  assertContains(config, 'destination: "/turler/roman"', "legacy genre redirect target");
  assertContains(workflow, 'legacy-redirect|/turler/edeb-roman|200', "follow-redirect probe expects final 200");
  assertContains(workflow, '"$effective_url" != "https://ilkoku.com/turler/roman"', "follow-redirect probe verifies exact destination");
  assertNotContains(workflow, 'legacy-404|/turler/edeb-roman|404', "redirected URL must not be flagged as a 404");
});


test("live census records HTTP robots directives and checks Google-specific scope", async (t) => {
  const { inspect, pageHasNoindex } = await import("./power-seo-live-census.mjs");
  assert.equal(pageHasNoindex({ robots: "index, follow", xRobotsTag: "noindex" }), true);
  assert.equal(pageHasNoindex({ googlebotRobots: "none" }), true);
  assert.equal(pageHasNoindex({ xRobotsTag: "googlebot: noindex, nofollow" }), true);
  assert.equal(pageHasNoindex({ xRobotsTag: "otherbot: noindex, nofollow" }), false);
  assert.equal(pageHasNoindex({ robots: "index, follow", xRobotsTag: "max-snippet: 120" }), false);
  assert.equal(pageHasNoindex({ robots: "index, max-image-preview: none", xRobotsTag: "googlebot: max-image-preview: none" }), false);
  assert.equal(pageHasNoindex({ robots: "index, max-image-preview: none, noindex" }), true);
  const html = '<html><head><title>Example</title><link rel="canonical" href="https://ilkoku.com/"><meta name="robots" content="index, follow"><meta name="googlebot" content="noindex"></head><body><main><h1>Example</h1></main></body></html>';
  t.mock.method(globalThis, "fetch", async () => new Response(html, {
    headers: { "Content-Type": "text/html", "X-Robots-Tag": "noindex" },
  }));
  const result = await inspect("https://ilkoku.com/");
  assert.equal(result.ok, true);
  assert.equal(result.xRobotsTag, "noindex");
  assert.equal(result.googlebotRobots, "noindex");
  assert.equal(pageHasNoindex(result), true);
  assert.ok(Number.isInteger(result.requestMs) && result.requestMs >= 0);
  assert.equal(result.firstAttemptMs, result.requestMs);
});

test("successful retry preserves first-attempt status and duration", async (t) => {
  const { inspect } = await import("./power-seo-live-census.mjs");
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => {
    calls++;
    if (calls === 1) return new Response("unavailable", { status: 503 });
    return new Response('<html><head><title>Example</title><link rel="canonical" href="https://ilkoku.com/"></head><body><main><h1>Example</h1></main></body></html>', { headers: { "Content-Type": "text/html" } });
  });
  const result = await inspect("https://ilkoku.com/");
  assert.equal(calls, 2);
  assert.equal(result.status, 200);
  assert.equal(result.recoveredTransientFailure, true);
  assert.equal(result.firstAttemptFailure, "http-503");
  assert.ok(Number.isInteger(result.firstAttemptMs) && result.firstAttemptMs >= 0);
  assert.ok(Number.isInteger(result.requestMs) && result.requestMs >= 0);
});


test("public URL graph preserves author ID case and joins the GSC graph correctly", async () => {
  const { internalLinksFromHtml, buildInternalLinkReview, buildHomeReachability, publicDynamicOffSitemapKind, inspect } =
    await import("./power-seo-live-census.mjs");
  const { buildAudit } = await import("./seo-audit-loop.mjs");
  const root = "https://ilkoku.com";
  const author = root + "/yazarlar/IKO-U-2026-000029";
  const lower = root + "/yazarlar/iko-u-2026-000029";
  const links = internalLinksFromHtml('<a href="/yazarlar/IKO-U-2026-000029?from=%2Fyazarlar">Author</a><a href="/yazarlar/iko-u-2026-000029">Other case</a>', root + "/");
  assert.deepEqual(links, [author, lower].sort());
  assert.equal(publicDynamicOffSitemapKind(author), "author");
  assert.equal(publicDynamicOffSitemapKind(root + "/admin/IKO-U-2026-000029"), null);
  const pages = [
    { url: root + "/", internalLinks: links, ok: true, canonicalMatches: true },
    { url: author, internalLinks: [root], ok: true, canonicalMatches: true },
  ];
  const cohort = new Set([root, author]);
  const linkReview = buildInternalLinkReview(pages, cohort);
  assert.deepEqual(linkReview.pageLinks[0].insideSitemap, [author]);
  assert.equal(linkReview.offSitemapTargets[0].url, lower);
  assert.equal(buildHomeReachability(pages, cohort).reachableCount, 2);
  const now = new Date("2026-11-25T17:00:00Z");
  const audit = buildAudit({
    now,
    gsc: { generatedAt: now.toISOString(), results: pages.map(p => ({ inspectionUrl: p.url, verdict: "NEUTRAL" })) },
    power: { checkedAt: now.toISOString(), results: pages, linkReview },
  });
  assert.equal(audit.rows.find(p => p.url === author).incomingSitemapPages, 1);
  assert.equal(audit.stats.noIncomingInSitemapGraph, 0);
});

test("canonical comparison cannot silently equate different author ID case", async (t) => {
  const { inspect } = await import("./power-seo-live-census.mjs");
  const url = "https://ilkoku.com/yazarlar/IKO-U-2026-000029";
  const lower = url.toLowerCase();
  let canonical = lower;
  t.mock.method(globalThis, "fetch", async () => new Response(
    '<html><head><title>Author</title><link rel="canonical" href="' + canonical + '"></head><body><main><h1>Author</h1></main></body></html>',
    { headers: { "content-type": "text/html" } },
  ));
  assert.equal((await inspect(url)).canonicalMatches, false);
  canonical = url;
  assert.equal((await inspect(url)).canonicalMatches, true);
});

test("agent discovery guide links only approved public canonical resources", () => {
  const guide = source("public/llms.txt");
  const config = source("next.config.ts");
  assert.ok(guide.startsWith("# İlkOku\n\n> "));
  const urls = [...guide.matchAll(/\]\((https:\/\/ilkoku\.com[^)]+)\)/g)].map((match) => match[1]);
  assert.deepEqual(urls.map((url) => new URL(url).pathname), [
    "/", "/hakkimizda", "/nasil-calisir", "/editoryal-standartlar",
    "/yazarlar-icin", "/okurlar-icin", "/editorler-icin", "/yayinevleri-icin",
    "/yazarlar-icin/kurgu", "/yazarlar-icin/edebiyat", "/iletisim",
    "/yasal/kullanim-sartlari", "/yasal/gizlilik-politikasi", "/yasal/kvkk",
    "/sitemap.xml",
  ]);
  assert.match(config, /source: "\/",\s*headers: \[\s*\{\s*key: "Link",\s*value: '<https:\/\/ilkoku\.com\/llms\.txt>; rel="describedby"; type="text\/plain", <https:\/\/ilkoku\.com\/agent\/home\.md>; rel="alternate"; type="text\/markdown"'/);
  assert.match(config, /source: "\/llms\.txt",\s*headers: \[\s*\{ key: "Content-Type", value: "text\/plain; charset=utf-8" \}/);
});


test("WebMCP registers only public read-only document tools and tolerates unsupported browsers", async () => {
  const { runInNewContext } = await import("node:vm");
  const script = source("public/agent/webmcp.js");
  const homepage = source("src/app/page.tsx");
  assertContains(homepage, 'src="/agent/webmcp.js" strategy="afterInteractive"', "homepage script");
  await runInNewContext(script, { document: {} });
  const registered = [];
  await runInNewContext(script, {
    document: { modelContext: { async registerTool(tool) { registered.push(tool); } } },
  });
  assert.deepEqual(registered.map((tool) => tool.name), ["ilkoku_get_platform_info", "ilkoku_list_public_resources"]);
  for (const tool of registered) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.inputSchema.additionalProperties, false);
    assert.equal(typeof tool.execute({ unexpected: true }).error, "string");
  }
  const info = registered[0].execute({});
  assert.equal(info.name, "İlkOku");
  assert.equal(info.roles.length, 4);
  const resources = registered[1].execute({}).resources;
  assert.equal(resources.length, 14);
  for (const resource of resources) {
    const url = new URL(resource.url);
    assert.equal(url.origin, "https://ilkoku.com");
    assert.doesNotMatch(url.pathname, /^(\/admin|\/api|\/hesabim|\/oku\/|\/sistem-yonetimi)/);
  }
  assert.ok(resources.some((resource) => resource.url === "https://ilkoku.com/llms.txt"));
  assert.ok(resources.some((resource) => resource.url === "https://ilkoku.com/agent/home.md"));
  await runInNewContext(script, {
    document: { modelContext: { async registerTool() { throw new Error("Preview API rejected"); } } },
  });
});


test("Book Index sitemap freshness reflects the visible 4 December content update", () => {
  const freshness = source("src/lib/search-content-freshness.ts");
  assertContains(
    freshness,
    'const BOOK_INDEX_OVERVIEW_CONTENT_UPDATED_AT = new Date("2026-12-04T18:38:54Z")',
    "overview content freshness uses the verified PR #2164 commit time",
  );
  assertContains(
    freshness,
    'const BOOK_INDEX_TURKEY_CONTENT_UPDATED_AT = new Date("2026-12-04T18:38:54Z")',
    "Turkey content freshness uses the verified PR #2164 commit time",
  );
  assertContains(
    freshness,
    '["/en-cok-satanlar", BOOK_INDEX_OVERVIEW_CONTENT_UPDATED_AT]',
    "overview route has its own sitemap freshness entry",
  );
  assertContains(
    freshness,
    '["/en-cok-satanlar/turkiye", BOOK_INDEX_TURKEY_CONTENT_UPDATED_AT]',
    "Turkey route has its own sitemap freshness entry",
  );
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  assertContains(
    sitemap,
    "applySearchCodeFreshness(filterSoftLaunchSitemapEntries",
    "code-owned page freshness reaches the live sitemap output",
  );
  const atom = source("src/app/recent-updates.atom/route.ts");
  assertContains(
    atom,
    "const sitemap = await buildSitemap()",
    "the Atom discovery feed inherits the same sitemap freshness values",
  );
});

test("GSC Book Index inspection waits for the live production commit and sitemap freshness", () => {
  const workflow = source(".github/workflows/gsc-book-index-url-inspection.yml");
  const waitIndex = workflow.indexOf("Wait for the matching production deployment");
  const sitemapIndex = workflow.indexOf("Verify live Book Index sitemap lastmod");
  const inspectIndex = workflow.indexOf("Inspect the two public Book Index URLs");

  assert.ok(waitIndex >= 0 && sitemapIndex > waitIndex && inspectIndex > sitemapIndex,
    "GSC inspection must wait for deployment and verify sitemap freshness before calling Google");
  assertContains(workflow, "EXPECTED_SHA: ${{ github.sha }}", "deployment gate uses the triggering commit");
  assertContains(workflow, "Cache-Control: no-store", "deployment and sitemap checks bypass stale caches");
  assertContains(workflow, "2026-12-04T18:38:54", "live sitemap must contain the verified Book Index content timestamp");
});
