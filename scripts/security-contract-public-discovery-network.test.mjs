import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { safeOneHopReturnPath } from "../src/lib/one-hop-return-path.mjs";
import { resolveHomepageSecondaryHref } from "../src/lib/homepage-secondary-href.mjs";
import { buildIndexablePublicGenreSchemaItems } from "../src/lib/public-genre-schema-items.mjs";

const ROOT = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
);

function source(relativePath) {
  return readFileSync(
    join(ROOT, relativePath),
    "utf8",
  );
}

function binary(relativePath) {
  return readFileSync(join(ROOT, relativePath));
}

function contains(text, fragment, label) {
  assert.ok(
    text.includes(fragment),
    `${label} must contain ${JSON.stringify(fragment)}`,
  );
}

function notContains(text, fragment, label) {
  assert.ok(
    !text.includes(fragment),
    `${label} must not contain ${JSON.stringify(fragment)}`,
  );
}

test("homepage public discovery CTA never leads crawlers to the gated reader workspace", () => {
  const homepage = source("src/features/homepage/HomepageExperience.tsx");
  const fallback = source("src/lib/homepage-public-content.ts");
  const security = source("src/lib/route-security.ts");

  contains(security, '{ approved: false, path: "/kesfet"', "reader workspace remains protected");
  contains(fallback, 'secondaryCtaHref: "/eserler"', "public catalogue is the default homepage destination");
  contains(homepage, 'resolveHomepageSecondaryHref(cmsSecondaryHref)', "homepage uses the tested CTA resolver");
  for (const [input, expected] of [
    ["/kesfet", "/eserler"],
    ["/kesfet?arama=test", "/eserler"],
    ["/kesfet/", "/eserler"],
    ["/kesfet/eser", "/eserler"],
    ["/kesfet#liste", "/eserler"],
    ["/kesfete", "/kesfete"],
    ["/eserler", "/eserler"],
    ["/nasil-calisir", "/nasil-calisir"],
    ["", "/nasil-calisir"],
  ]) {
    assert.equal(resolveHomepageSecondaryHref(input), expected, `homepage CTA ${input} resolves correctly`);
  }
  contains(homepage, 'const secondaryLabel = cmsSecondaryHref', "approved CMS CTA label stays unchanged");
});

test("Ahrefs social preview: public catalogue and coverless books retain approved fallback image", () => {
  const catalogue = source("src/app/eserler/page.tsx");
  const book = source("src/app/kitap/[slug]/page.tsx");

  contains(catalogue, 'images: [{ url: publicBrandSocialImage, alt: pageTitle }]',
    "public catalogue always has Open Graph image");
  contains(catalogue, "images: [publicBrandSocialImage]",
    "public catalogue always has Twitter image");
  contains(book, "const socialImage = cover ?? publicBrandSocialImage;",
    "coverless published books use approved brand fallback");
  contains(book, "images: [socialImage]",
    "book Twitter metadata includes a fallback image");
  contains(book, "images: [{ url: socialImage, alt:",
    "book Open Graph metadata includes a fallback image");
});

test("SiteGuru: noindex auth and passport pages declare complete canonical OG URLs", () => {
  const metadataBuilder = source("src/lib/public-page-metadata.ts");
  contains(metadataBuilder, "url: canonicalUrl,",
    "shared metadata builder emits the Open Graph URL");

  for (const [route, canonical] of [
    ["giris", "/giris"],
    ["kayit", "/kayit"],
    ["sifremi-unuttum", "/sifremi-unuttum"],
  ]) {
    const page = source(`src/app/${route}/page.tsx`);
    contains(page, "createPublicPageMetadata({",
      `${route} emits complete social metadata`);
    contains(page, `canonical: "${canonical}"`,
      `${route} keeps its stable page address`);
    contains(page, "noIndex: true",
      `${route} remains crawlable but excluded from indexing`);
  }

  const passport = source("src/app/kitap/[slug]/pasaport/page.tsx");
  contains(passport, "export async function generateMetadata({",
    "passport OG URL is generated for each book slug");
  contains(passport, 'canonical: `/kitap/${encodeURIComponent(slug)}/pasaport`',
    "passport canonical remains stable without from parameter");
  contains(passport, "noIndex: true",
    "passport retains the existing noindex policy");
  contains(passport, "await enforceAdultWorkGate({",
    "passport adult-access flow remains enforced");
});

test("P1: public genre and author metadata share request-local DB reads", () => {
  const library = source("src/features/public-discovery/library.ts");
  const author = source("src/app/yazarlar/[publicId]/page.tsx");
  const genre = source("src/app/turler/[slug]/page.tsx");

  contains(library, 'import { cache } from "react";',
    "React request cache without cross-request data staleness");
  contains(library, "getPublicGenres = cache(async function getPublicGenres(",
    "genre list lookup deduplicates metadata and page body");
  contains(library, "getPublicAuthorById = cache(async function getPublicAuthorById(",
    "author lookup deduplicates metadata and page body");
  contains(library, "const genres = await getPublicGenres();",
    "single-genre lookup reuses the shared public catalogue");
  contains(library, "where: publicWorkPublicationWhere,",
    "deduplication preserves publication filtering");
  contains(library, "deletedAt: null,",
    "deduplication preserves active author filtering");
  contains(author, "getPublicAuthorById(publicId)",
    "author route uses request-local shared lookup");
  contains(genre, "getPublicGenreBySlug(slug)",
    "genre route uses request-local shared lookup");
  contains(genre, "getSearchIndexEligibleGenreSlugs(genre.sourceGenres)",
    "genre metadata checks only the selected genre's eligible publications");
  contains(genre, "page === 1 && (eligibleGenreSlugs?.has(genre.slug) ?? true)",
    "QA-only genre is noindexed when eligibility is known");
  contains(genre, "catch (error)",
    "metadata eligibility failures must not break public genre rendering");
  contains(library, "isSearchIndexExcludedPublicWorkSlug(work.slug)",
    "demo-only genres are not valid search landings");
  notContains(library, "unstable_cache(",
    "no cross-request stale public genre or author cache");
});

test("public catalogue hides unsupported legacy taxonomy links and bounds return hops", () => {
  const stream = source("src/features/public-discovery/PublicWorkStream.tsx");
  const author = source("src/app/yazarlar/[publicId]/page.tsx");
  const genre = source("src/app/turler/[slug]/page.tsx");
  const genreSystem = source("src/lib/genre-system.ts");

  contains(genreSystem, "genreByNormalizedLabel.get", "supported taxonomy lookup");
  contains(stream, "const supportedGenre = normalizeGenreLabel(genre)", "work card taxonomy guard");
  contains(author, "const supportedGenre = normalizeGenreLabel(genre)", "author taxonomy guard");
  contains(stream, "const genreHref = supportedGenre", "work genre links require known label");
  contains(author, "{supportedGenre ? (", "author genre links require known label");
  notContains(stream, "publicTaxonomySlug(genre)", "legacy work genres must not link to 404");
  notContains(author, "publicTaxonomySlug(genre)", "legacy author genres must not link to 404");
  contains(stream, 'safeOneHopReturnPath(returnPath, "/eserler")',
    "public work cards must not generate nested from= paths");
  contains(author, '?from=${encodeURIComponent(profilePath)}',
    "author book, passport and genre links use direct canonical author origin");
  notContains(author, '?from=${encodeURIComponent(profileContextPath)}',
    "author navigation context is not embedded into onward crawlable links");
  contains(author, 'value={profileContextPath}',
    "favorite form still preserves its exact return context");
  assert.equal(
    safeOneHopReturnPath(
      "/turler/roman?sayfa=2&from=%2Fyazarlar%2FIKO-U-2026-000014",
      "/eserler",
    ),
    "/turler/roman?sayfa=2",
    "genre pagination is retained while stale nested from history is dropped",
  );
  contains(stream, '{genre || "Tür belirtilmedi"}', "legacy genre remains visible as text");
  contains(author, '{genre || "Tür belirtilmedi"}', "author legacy genre remains visible as text");

  for (const page of [author, genre]) {
    contains(page, "safeOneHopReturnPath(value,", "bounded one-hop navigation context");
    notContains(page, "return value;", "raw nested history must not be propagated");
  }
  assert.equal(
    safeOneHopReturnPath("/yazarlar/IKO-U-2026-000014?from=%2Fturler%2Froman", "/yazarlar"),
    "/yazarlar/IKO-U-2026-000014",
    "nested author from is stripped",
  );
  assert.equal(
    safeOneHopReturnPath("/turler/roman?from=%2Feserler%3Ffrom%3D%2Fyazarlar", "/turler"),
    "/turler/roman",
    "nested genre from is stripped",
  );
});

test("GSC filtered author directory URLs stay canonical but noindex", () => {
  const page = source("src/app/yazarlar/page.tsx");

  contains(
    page,
    "type PublicAuthorsSearchParams = Record<",
    "author directory accepts all URL query parameters for metadata classification",
  );
  contains(
    page,
    "string | string[] | undefined",
    "author directory query type matches Next.js search parameter values",
  );
  contains(
    page,
    "const hasQueryParameters = Object.keys(query).length > 0;",
    "any filter or sort parameter marks the directory URL as a variant",
  );
  contains(
    page,
    'robots: { index: !hasQueryParameters, follow: true }',
    "only the clean author directory URL remains indexable",
  );
  contains(
    page,
    'alternates: { canonical: "/yazarlar" }',
    "all variants retain the canonical author directory",
  );
  contains(
    page,
    "const search = query.arama?.trim().slice(0, 100) || undefined;",
    "the existing user-facing author search behavior is preserved",
  );
});


test("Ahrefs crawl cleanup: author directory omits QA-only authors without changing publication queries", () => {
  const library = source("src/features/public-discovery/library.ts");
  const list = source("src/app/yazarlar/page.tsx");
  const detail = source("src/app/yazarlar/[publicId]/page.tsx");
  const directory = library.slice(
    library.indexOf("export async function getPublicAuthors("),
    library.indexOf("export const getPublicAuthorById", library.indexOf("export async function getPublicAuthors(")),
  );

  contains(directory, "works: {", "author directory loads work slugs through a supported relation");
  contains(directory, "where: publicWorkPublicationWhere,", "existing tested publication query is preserved");
  contains(directory, "const authors = authorRows.flatMap(({ works, ...author }) => {",
    "filtering happens after the database read, not inside Prisma");
  contains(directory, "!isSearchIndexExcludedPublicWorkSlug(work.slug)",
    "demo/test work policy shared with XML sitemap");
  contains(directory, "return eligibleCount > 0",
    "authors with no independently indexable work must not be linked");
  contains(directory, "_count: { works: eligibleCount }",
    "displayed author counts match search-index eligible works");
  notContains(directory, "NOT:", "do not repeat the production-crashing grouped NOT filter");
  notContains(directory, "startsWith:", "do not repeat the production-crashing prefix predicate");
  contains(list, "getPublicAuthors(search)", "public author list uses filtered directory");
  contains(detail, "getPublicAuthorById(publicId)",
    "direct profile reads, including QA fixtures, stay unchanged");
});

test("auth: Turkish login alias redirects without blocking the canonical public entry", () => {
  const config = source("next.config.ts");
  const start = config.indexOf("async redirects() {");
  const end = config.indexOf("async rewrites() {", start);
  const redirects = config.slice(start, end);
  contains(redirects, 'source: "/giriş"', "Turkish-encoded /giriş is not a 404");
  contains(redirects, 'destination: "/giris"', "Unicode alias redirects to canonical login");
  contains(redirects, "permanent: true", "alias is a permanent SEO redirect");
  contains(config, '"/giris",', "canonical login keeps noindex header without auth blocking");
  contains(config, '"/kayit",', "registration stays public");
  contains(config, '"/sifremi-unuttum",', "password recovery stays public");
});

test("primary public catalogue only links to valid genre landing pages", () => {
  const catalogue = source("src/app/eserler/page.tsx");
  contains(catalogue, "normalizeGenreLabel(work.genre)", "catalogue must check supported taxonomy");
  contains(catalogue, "const genreHref = supportedGenre", "catalogue must not link unsupported genres");
  contains(catalogue, "publicTaxonomySlug(supportedGenre)", "catalogue links must normalize validated genres");
  notContains(catalogue, "publicTaxonomySlug(work.genre)", "legacy genre labels must not emit 404 links");
  contains(catalogue, "<span>{genre}</span>", "unrecognized legacy genres remain visible as text");
});

test("public genre cards link directly to canonical URLs and preserve search return context only when needed", () => {
  const directory = source("src/app/turler/page.tsx");
  contains(directory, "href={search", "normal unfiltered genres use canonical href");
  contains(directory, '?from=${encodeURIComponent(returnPath)}', "filtered directory retains a return path");
  contains(directory, ': `/turler/${genre.slug}`}', "unfiltered cards link without query parameters");
  notContains(directory, 'href={`/turler/${genre.slug}?from=', "never append from to every genre URL");
});

test("how-it-works trust page stays discovery-led, CMS-compatible and truthful", () => {
  const content = source("src/content/how-it-works.ts");
  const page = source("src/app/nasil-calisir/page.tsx");
  const experience = source("src/components/content/HowItWorksExperience.tsx");
  const experienceStyles = source("src/app/nasil-calisir/how-it-works.css");
  const preview = source("src/app/icerik/onizleme/sayfa/[id]/page.tsx");
  const cmsStore = source("src/lib/cms-public-page-store.ts");
  const guideIndex = source("src/app/rehber/page.tsx");
  const guideDetail = source("src/app/rehber/[slug]/page.tsx");

  contains(content, "Eser İlkOku'da nasıl ilerler?", "work journey");
  contains(content, "Kim neyi görebilir?", "visibility matrix");
  contains(content, "Eser Pasaportu; eserin İlkOku'da", "passport evidence boundary");
  contains(content, "Kademeli geliştirmede", "truthful feature status");
  contains(content, "İlkOku sana ne kazandırır?", "positive platform value section");
  contains(page, 'getPublishedCmsPublicPageState("nasil-calisir")', "CMS-owned public page");
  contains(page, "HowItWorksExperience", "branded how-it-works experience");
  contains(experience, 'src="/how-it-works/journey.webp"', "brand-matched journey visual");
  contains(experience, "EditorialBody body={part.body}", "CMS journey content in cards");
  contains(experience, 'sectionMap.get("İlkOku sana ne kazandırır?")', "positive dark value card");
  contains(experienceStyles, ".how-step--passport > h3 { grid-column: 2;", "passport title grid boundary");
  notContains(experienceStyles, ".how-footer", "hidden legacy footer style no longer ships");
  notContains(experienceStyles, ".how-header", "hidden legacy header style no longer ships");
  contains(experienceStyles, ".how-start { padding: clamp(5rem, 9vw, 8rem) 0", "start-to-discovery spacing boundary");
  contains(preview, 'page.contentKey === "page:tr:nasil-calisir"', "visual CMS preview boundary");
  contains(page, '"@type": "WebPage"', "WebPage schema");
  contains(cmsStore, "status = 'published'", "published CMS boundary");
  contains(cmsStore, '"nasil-calisir": {', "legacy trust-copy bridge");
  contains(cmsStore, "getBundledCopyForLegacyCms", "future CMS ownership recovery gate");
  contains(guideIndex, 'permanentRedirect("/nasil-calisir")', "retired guide index redirect");
  contains(guideDetail, "legacyGuideTargets", "legacy guide detail redirects");
});

test("public trust visual library is complete and deployment-safe", () => {
  const registry = source("src/content/public-trust-page-visuals.ts");
  const visualPairs = [
    ["/nasil-calisir", "public/how-it-works/journey.webp"],
    ["/editoryal-standartlar", "public/trust-pages/editorial-standards.webp"],
    ["/icerik-ve-yas-politikasi", "public/trust-pages/content-age-policy.webp"],
    ["/topluluk-kurallari", "public/trust-pages/community-rules.webp"],
    ["/telif-bildirimi", "public/trust-pages/copyright-notice.webp"],
    ["/yazarlar-icin", "public/trust-pages/for-writers.webp"],
    ["/editorler-icin", "public/trust-pages/for-editors.webp"],
    ["/yayinevleri-icin", "public/trust-pages/for-publishers.webp"],
  ];

  for (const [route, assetPath] of visualPairs) {
    const publicPath = assetPath.replace(/^public/, "");
    const asset = binary(assetPath);

    contains(registry, `\"${route}\"`, `visual route ${route}`);
    contains(registry, `src: \"${publicPath}\"`, `visual asset ${publicPath}`);
    assert.equal(asset.subarray(0, 4).toString("ascii"), "RIFF", `${assetPath} RIFF header`);
    assert.equal(asset.subarray(8, 12).toString("ascii"), "WEBP", `${assetPath} WebP header`);
    assert.ok(asset.length > 50_000, `${assetPath} must not be an empty placeholder`);
    assert.ok(asset.length < 250_000, `${assetPath} must stay inside the hero image budget`);
  }

  contains(registry, "satisfies Record<PublicTrustPagePath, PublicTrustPageVisual>", "exhaustive visual registry");
  contains(registry, "focalPoint", "responsive crop focal point");
});

test("editorial standards stay CMS-compatible and independent review access stays fail-closed", () => {
  const content = source("src/content/editorial-standards.ts");
  const page = source("src/app/editoryal-standartlar/page.tsx");
  const experience = source("src/components/content/EditorialStandardsExperience.tsx");
  const preview = source("src/app/icerik/onizleme/sayfa/[id]/page.tsx");
  const starterContent = source("src/features/cms/starter-content-actions.ts");
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const collector = source("src/features/system-map/collector.ts");
  const howItWorks = source("src/components/content/HowItWorksExperience.tsx");
  const cmsStore = source("src/lib/cms-public-page-store.ts");
  const queries = source("src/features/editor-workspace/queries.ts");
  const completedReviewPage = source("src/app/editor/incelemeler/[workId]/page.tsx");
  const detailQuery = queries.slice(queries.indexOf("export async function getEditorReviewDetail"));

  contains(content, "yaratıcı yön hakkındaki son karar yazarda kalır", "writer decision boundary");
  contains(content, "kendi raporunu hazırlarken birinci raporu görmez", "second-editor independence boundary");
  contains(content, "açıkça yetkilendirilmemiş üçüncü taraf servislerine", "unauthorized third-party service boundary");
  contains(content, "profesyonel bir ikinci bakış", "editorial value proposition");
  contains(page, 'getPublishedCmsPublicPageState("editoryal-standartlar")', "CMS-owned editorial standards page");
  contains(page, "EditorialStandardsExperience", "branded editorial standards experience");
  contains(experience, 'getPublicTrustPageVisual("/editoryal-standartlar")', "prepared editorial visual");
  contains(experience, "criteria.sections.map", "CMS criteria cards");
  contains(preview, 'page.contentKey === "page:tr:editoryal-standartlar"', "visual CMS preview boundary");
  contains(starterContent, 'contentKey: "page:tr:editoryal-standartlar"', "CMS starter draft");
  contains(cmsStore, '"editoryal-standartlar": {', "legacy editorial CMS bridge");
  contains(sitemap, "${baseUrl}/editoryal-standartlar", "editorial standards sitemap route");
  contains(collector, '"/nasil-calisir | /editoryal-standartlar | /icerik-ve-yas-politikasi"', "public trust system map");
  contains(source("src/lib/public-site-navigation.ts"), 'href: "/editoryal-standartlar"', "public inbound editorial standards link in the shared visible footer");

  contains(detailQuery, 'editorReviewStatus: "completed"', "completed work access boundary");
  contains(detailQuery, "work: {\n                is: {\n                  assignedEditorId: editorId", "first editor data-minimization boundary");
  contains(detailQuery, 'stage: "second"', "second assignment report boundary");
  contains(detailQuery, 'status: "completed"', "completed second assignment boundary");
  notContains(detailQuery, "take: 1", "single-report truncation");
  contains(completedReviewPage, "work.assignedEditorId === profile.id", "first editor comparison boundary");
  contains(completedReviewPage, "report.editorId !== profile.id", "independent report selection");
  contains(completedReviewPage, "Bağımsız değerlendirme tamamlandıktan sonra açıldı", "post-completion disclosure label");
});

test("content and age policy is enforced from work creation to the public reading boundary", () => {
  const content = source("src/content/content-age-policy.ts");
  const page = source("src/app/icerik-ve-yas-politikasi/page.tsx");
  const experience = source("src/components/content/ContentAgePolicyExperience.tsx");
  const preview = source("src/app/icerik/onizleme/sayfa/[id]/page.tsx");
  const starterContent = source("src/features/cms/starter-content-actions.ts");
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const collector = source("src/features/system-map/collector.ts");
  const cmsStore = source("src/lib/cms-public-page-store.ts");
  const schema = source("prisma/schema.prisma");
  const migration = source("prisma/migrations/20260825150000_work_content_classification/migration.sql");
  const validators = source("src/features/works/validators.ts");
  const actions = source("src/features/works/actions.ts");
  const writerFlow = source("src/features/writer/components/NewWorkFlow.tsx");
  const publish = source("src/features/works/publish-work-event.ts");
  const showcase = source("src/features/showcase/components/BookShowcase.tsx");
  const library = source("src/features/public-discovery/library.ts");
  const publicStream = source("src/features/public-discovery/PublicWorkStream.tsx");
  const adultAccess = source("src/lib/adult-content-access.ts");
  const memberQueries = source("src/features/works/member-public-queries.ts");

  contains(content, "eserin tamamındaki en yoğun içeriğe göre", "highest-intensity rule");
  contains(content, "18+ eserler İlkOku'da yayımlanabilir", "truthful adult publication boundary");
  contains(content, "iki ayrı koşul birlikte aranır", "two-step adult access policy");
  contains(content, "doğru eserle doğru beklentiyle buluşturmaktır", "reader discovery value");
  contains(content, "Sınıflandırılmadı", "legacy unrated boundary");
  notContains(content, "yayın öncesinde insan eliyle incelenir", "no fabricated pre-publication review");
  notContains(content, "otomatik içerik taraması yapılır", "no fabricated automated scanner");
  contains(page, 'getPublishedCmsPublicPageState("icerik-ve-yas-politikasi")', "CMS-owned content-age page");
  contains(experience, 'getPublicTrustPageVisual("/icerik-ve-yas-politikasi")', "prepared policy visual");
  contains(preview, 'page.contentKey === "page:tr:icerik-ve-yas-politikasi"', "visual CMS preview boundary");
  contains(starterContent, 'contentKey: "page:tr:icerik-ve-yas-politikasi"', "CMS starter draft");
  contains(cmsStore, '"icerik-ve-yas-politikasi": {', "legacy content-age CMS bridge");
  contains(sitemap, "${baseUrl}/icerik-ve-yas-politikasi", "content-age sitemap route");
  contains(collector, "/eserlerim · NewWorkFlow içerik sınıfı/bölüm/yayın çalışma alanı", "classification system map workflow");

  contains(schema, "contentRating           WorkContentRating", "work rating field");
  contains(schema, "contentWarnings         String?", "work warnings field");
  contains(schema, "contentRatingConfirmedAt DateTime?", "classification confirmation field");
  contains(schema, "@default(unrated)", "legacy work safe default");
  contains(migration, "DEFAULT 'unrated'", "migration safe default");
  contains(validators, "contentClassificationConfirmed: z.literal(true", "required author confirmation");
  contains(validators, 'value.contentRating !== "all_ages" && value.contentWarnings.length === 0', "warning required above all-ages");
  contains(actions, 'formData.getAll("contentWarnings")', "multi-value warning parsing");
  contains(writerFlow, "ClassificationFields", "classification before work creation");
  contains(writerFlow, 'href="/icerik-ve-yas-politikasi"', "writer policy link");

  const lockIndex = publish.indexOf("FOR UPDATE");
  const unratedIndex = publish.indexOf('locked[0].contentRating === "unrated"');
  const publicUpdateIndex = publish.indexOf('visibility: "public"');
  assert.ok(lockIndex >= 0 && lockIndex < unratedIndex, "classification gate must run after canonical row lock");
  assert.ok(unratedIndex < publicUpdateIndex, "classification confirmation must run before public mutation");
  notContains(publish, "18+ eserlerin herkese açık yayını", "retired blanket adult publication block");

  contains(showcase, 'aria-labelledby="icerik-sinifi"', "reading-before-rating disclosure");
  contains(showcase, "parseWorkContentWarnings", "public warning normalization");
  assert.ok(showcase.indexOf("showcase-content-rating") < showcase.indexOf("showcase-cta"), "rating must be rendered before reading CTA");
  contains(library, "contentRating: true", "public discovery rating projection");
  contains(library, 'not: "adult_18"', "anonymous adult discovery defense in depth");
  contains(adultAccess, "canAccessAdultContent: isAdult && Boolean(consentedAt)", "member adult two-step decision");
  contains(memberQueries, "getAdultContentAccess", "member public query age and consent boundary");
  contains(publicStream, "workContentRatingDetails[work.contentRating].shortLabel", "public discovery rating label");
  notContains(source("src/features/works/repository.ts"), "async publishWork(", "legacy publication bypass");
  notContains(source("src/features/works/repository.ts"), "async publishChapter(", "legacy chapter publication bypass");
});

test("sitemap, homepage and book pages form a truthful public graph", () => {
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const homepage = source("src/app/page.tsx");
  const homepageExperience = source("src/features/homepage/HomepageExperience.tsx");
  const publicNavigation = source("src/lib/public-site-navigation.ts");
  const book = source("src/app/kitap/[slug]/page.tsx");
  const showcase = source(
    "src/features/showcase/components/BookShowcase.tsx",
  );
  const retiredMap = source("src/app/harita/kesif/page.tsx");
  const collector = source("src/features/system-map/collector.ts");

  contains(sitemap, "${baseUrl}/nasil-calisir", "active public sitemap route");
  contains(sitemap, '["eserler", "yazarlar", "turler"]', "public discovery sitemap roots");
  notContains(sitemap, "url: \`${baseUrl}/eserler\`", "retired work directory sitemap route");
  notContains(sitemap, "url: \`${baseUrl}/yazarlar\`", "retired author directory sitemap route");
  notContains(sitemap, "url: \`${baseUrl}/turler\`", "retired genre directory sitemap route");

  notContains(sitemap, "foundationalGuides", "retired guide sitemap source");
  notContains(sitemap, "contentKey LIKE 'guide:%'", "retired CMS guide sitemap inventory");
  contains(homepage, 'import HomepageExperience from "@/features/homepage/HomepageExperience"', "homepage neutral experience boundary");
  notContains(homepage, "onizleme/ana-sayfa-yeni", "homepage must not depend on the preview namespace");
  contains(homepageExperience, 'resolveHomepageSecondaryHref(cmsSecondaryHref)', "homepage delegates public CTA resolution");
  contains(source("src/lib/homepage-secondary-href.mjs"), 'return cmsHref || "/nasil-calisir";', "homepage live public fallback stays safe");
  notContains(homepageExperience, '|| "/eserler"', "homepage paused discovery fallback");
  contains(publicNavigation, "export const publicDiscoveryEnabled = true", "shared discovery pause");
  contains(publicNavigation, 'href: "/eserler"', "retired work catalog route");
  contains(publicNavigation, 'href: "/yazarlar"', "retired author route");
  contains(publicNavigation, 'href: "/turler"', "retired genre route");
  notContains(homepageExperience, "2.847+", "fabricated writer count");
  notContains(homepageExperience, "18.592+", "fabricated reader count");
  notContains(book, "publicDiscoveryEnabled", "retired book discovery gate");
  notContains(book, "/eserler", "retired book directory breadcrumb");
  notContains(book, "/yazarlar/", "retired book author route");
  contains(book, '"@type": "BreadcrumbList"', "book breadcrumbs");
  contains(book, 'name: "Ana Sayfa"', "book public breadcrumb");
  contains(showcase, "bookContextPath", "book preserves reading origin");
  contains(showcase, "encodedBookContextPath", "nested book return context");
  notContains(showcase, "publicDiscoveryEnabled", "retired showcase discovery gate");
  notContains(showcase, "/yazarlar/", "retired showcase author route");
  contains(showcase, "Yayında · Üyelikle okunabilir", "truthful chapter access label");
  contains(retiredMap, 'permanentRedirect("/harita")', "retired discovery map redirect");
  contains(collector, '"/icerik/sayfalar", "/icerik/onizleme/sayfa/[id]"', "trust page CMS workflow map");
  contains(collector, 'id: "public-trust"', "visual trust workflow map");
});

test("public discovery keeps the anonymous-to-member reading line closed", () => {
  const chapter = source(
    "src/app/oku/[slug]/[chapterSlug]/page.tsx",
  );
  const readingExperience = source(
    "src/features/reading/components/ReadingExperience.tsx",
  );
  const favorites = source("src/features/reader/favorites.ts");
  const comments = source("src/features/reader/comments.ts");
  const commentEmail = source("src/features/reader/comment-email.actions.ts");
  const loginForm = source(
    "src/features/auth/components/LoginForm.tsx",
  );
  const loginSecurity = source(
    "src/features/auth/login-security-actions.ts",
  );
  const registerPage = source("src/app/kayit/page.tsx");
  const registerForm = source(
    "src/features/auth/components/RegisterForm.tsx",
  );
  const authActions = source("src/features/auth/actions.ts");

  contains(chapter, "index: false", "chapter noindex policy");
  contains(chapter, "follow: false", "chapter nofollow policy");
  contains(chapter, "getCurrentSessionContext", "chapter session lookup");
  contains(chapter, "MAX_RETURN_PATH_LENGTH", "bounded chapter return context");
  contains(chapter, "publicReturnTo = getSafeReturnPath(query.from)", "chapter keeps book context");
  contains(chapter, '?from=${encodeURIComponent(publicReturnTo)}', "login continuation keeps book context");
  contains(
    chapter,
    'redirect(`/giris?sonraki=${encodeURIComponent(returnPath)}`)',
    "chapter authentication redirect",
  );
  contains(chapter, "enforceAdultWorkGate", "adult reading gate");

  contains(readingExperience, "bookReturnPath", "reading back-link context");
  contains(readingExperience, "currentChapterPath", "reading action return context");
  contains(readingExperience, '?from=${encodedReturnTo}', "chapter navigation keeps origin context");
  contains(readingExperience, "value={currentChapterPath}", "reading mutations keep origin context");
  contains(favorites, ".max(5000)", "favorite nested return-path budget");
  contains(comments, "returnPath: z.string().min(1).max(5000)", "comment nested return-path budget");
  contains(commentEmail, "returnPath: z.string().min(1).max(5000)", "reply nested return-path budget");

  contains(loginForm, "registerHref", "login-to-registration continuation");
  contains(loginForm, "/kayit?sonraki=${encodeURIComponent(nextPath)}", "registration target preservation");
  contains(loginSecurity, "MAX_NEXT_PATH_LENGTH = 5000", "bounded login continuation");
  contains(registerPage, "rol?: string", "registration role query");
  contains(registerPage, "sonraki?: string", "registration continuation query");
  contains(registerPage, "initialRole={registrationRole(rol)}", "writer CTA role preservation");
  contains(registerForm, 'name="next"', "registration continuation hidden field");
  contains(registerForm, "initialRole ?? \"reader\"", "registration role initialization");
  contains(registerForm, "loginHref", "registration-to-login continuation");
  contains(authActions, "MAX_NEXT_PATH_LENGTH = 5000", "bounded registration continuation");
  contains(authActions, "safeInternalPath", "safe registration continuation helper");
  contains(authActions, 'safeInternalPath(getText(formData, "next"))', "registration continuation validation");
  contains(authActions, "redirect(safeNextPath || roleDestinations[role])", "post-registration continuation");
});


test("related-book navigation uses a bounded one-hop from param while reading paths keep their origin", () => {
  const showcase = source("src/features/showcase/components/BookShowcase.tsx");
  contains(
    showcase,
    "const encodedRelatedBookReturnPath = encodeURIComponent(`/kitap/${work.slug}`);",
    "related books retain only the immediate book path",
  );
  assert.equal(
    (showcase.match(/href=\{`\/kitap\/\$\{related\.slug\}\?from=\$\{encodedRelatedBookReturnPath\}`\}/gu) ?? []).length,
    2,
    "same-author and similar-work links must both use bounded return paths",
  );
  assert.ok(
    !showcase.includes("href={`/kitap/${related.slug}?from=${encodedBookContextPath}`}"),
    "related books must not copy nested reading history",
  );
  contains(
    showcase,
    "const encodedBookContextPath = encodeURIComponent(bookContextPath);",
    "reading, purchase and passport links retain current book route",
  );
  contains(
    showcase,
    'const bookContextPath = `/kitap/${work.slug}`;',
    "only the immediate book path is propagated to reading, purchase and passport",
  );
  notContains(
    showcase,
    'const bookContextPath = `/kitap/${work.slug}?from=${encodeURIComponent(returnTo)}`;',
    "reading links cannot nest previous-page history inside from",
  );
  for (const incoming of [
    "/",
    "/kitap/demo-ikinci-bakis",
    "/kitap/demo-ikinci-bakis?from=%2Fkitap%2Fdemo-cifte-koridor",
  ]) {
    const nextBookContext = "/kitap/demo-dis-editor-hazir";
    const target = `/kitap/demo-dis-editor-hazir/pasaport?from=${encodeURIComponent(nextBookContext)}`;
    const from = new URL(target, "https://ilkoku.com").searchParams.get("from");
    assert.equal(from, nextBookContext, `one-hop passport return for ${incoming}`);
    assert.ok(!from.includes("?"), "no nested navigation history");
  }

  // Even a long incoming legacy ?from= chain must never propagate to the next book.
  let current = "/kitap/demo-ikinci-bakis?from=%2Fkitap%2Fdemo-kayip-harfler%3Ffrom%3D%252F";
  for (let n = 0; n < 20; n += 1) {
    const currentSlug = new URL(current, "https://ilkoku.com").pathname.split("/").at(-1);
    const nextSlug = n % 2 ? "demo-kayip-harfler" : "demo-dis-editor-hazir";
    current = `/kitap/${nextSlug}?from=${encodeURIComponent(`/kitap/${currentSlug}`)}`;
    const from = new URL(current, "https://ilkoku.com").searchParams.get("from");
    assert.equal(from, `/kitap/${currentSlug}`);
    assert.ok(!from.includes("?"), "nested from must never return");
    assert.ok(current.length < 150, "navigation URL growth must remain bounded");
  }
});


test("first-party book covers use responsive Next images without changing remote or missing cover fallback", () => {
  const cover = source("src/features/showcase/components/BookCover.tsx");
  contains(cover, 'import Image from "next/image";', "Next image primitive is used only for own CMS");
  contains(cover, "const firstPartyMediaPath = coverUrl?.match(", "safe CMS-only URL allowlist");
  contains(cover, "api\\/media\\/", "CMS media path");
  contains(cover, "firstPartyMediaPath ? (", "external cover fallback remains in place");
  contains(cover, "src={firstPartyMediaPath}", "optimized source is own media UUID");
  contains(cover, 'src={coverUrl}', "existing arbitrary remote cover URL remains untouched");
  contains(cover, 'className="showcase-cover__image"', "CSS class, aspect ratio and layout retained");
  contains(cover, 'alt={`${title} kapak görseli`}', "accessible image alt retained");
  contains(cover, '<span className="showcase-cover__star"', "no-image design preserved");
  contains(cover, "width={1024}", "image intrinsic dimensions set");
  contains(cover, "height={1536}", "image intrinsic proportions set");
  contains(cover, 'loading={compact ? "lazy" : "eager"}', "above-the-fold book cover remains eager, compact covers lazy");
});

test("legacy return-path normalization bounds nested book and passport navigation without losing useful filters", () => {
  const immediate = "/kitap/demo-ikinci-bakis";
  let oldPath = "/kitap/demo-kayip-harfler";
  for (let n = 0; n < 25; n += 1) {
    const next = `/kitap/demo-kayip-harfler?from=${encodeURIComponent(oldPath)}`;
    if (next.length > 1400) break;
    oldPath = next;
  }
  const normalized = safeOneHopReturnPath(oldPath, "/");
  assert.equal(normalized, "/kitap/demo-kayip-harfler", "legacy recursive context reduced to one previous book");
  assert.ok(normalized.length < 100, "newly generated navigation URL is bounded");

  const bookReturn = `/kitap/demo-tamamlanan-dosya?from=${encodeURIComponent(immediate + "?from=%2F")}`;
  const safe = safeOneHopReturnPath(new URL(bookReturn, "https://ilkoku.com").searchParams.get("from") ?? undefined, "/");
  assert.equal(safe, immediate, "old return chains terminate at the immediate book route");
  const passportUrl = `/kitap/demo-tamamlanan-dosya/pasaport?from=${encodeURIComponent(`/kitap/demo-tamamlanan-dosya?from=${encodeURIComponent(safe)}`)}`;
  const passportOrigin = new URL(passportUrl, "https://ilkoku.com").searchParams.get("from") ?? undefined;
  assert.equal(safeOneHopReturnPath(passportOrigin, "/kitap/demo-tamamlanan-dosya"), "/kitap/demo-tamamlanan-dosya", "passport return does not perpetuate old history");

  assert.equal(safeOneHopReturnPath("/kesfet?sayfa=3&tur=roman", "/"), "/kesfet?sayfa=3&tur=roman", "discovery filters remain unchanged");
  assert.equal(safeOneHopReturnPath("/kesfet?sayfa=3&from=%2Fkitap%2Ffoo&tur=roman", "/"), "/kesfet?sayfa=3&tur=roman", "only nested history is dropped");
  assert.equal(safeOneHopReturnPath("/kitap/demo-kayip-harfler", "/"), "/kitap/demo-kayip-harfler", "plain previous book route unchanged");
  assert.equal(safeOneHopReturnPath("//bad.example/path", "/"), "/", "protocol relative external redirects refused");
  assert.equal(safeOneHopReturnPath("https://bad.example", "/"), "/", "external absolute URLs refused");
  assert.equal(safeOneHopReturnPath("/kitap/".padEnd(1600, "a"), "/"), "/", "oversized context has safe fallback");
  assert.equal(safeOneHopReturnPath(undefined, "/kitap/demo-tamamlanan-dosya"), "/kitap/demo-tamamlanan-dosya", "passport default preserves current book");
});

test("legacy book and passport pages normalize return history before rendering outbound links", () => {
  const book = source("src/app/kitap/[slug]/page.tsx");
  const passport = source("src/app/kitap/[slug]/pasaport/page.tsx");
  const showcase = source("src/features/showcase/components/BookShowcase.tsx");

  contains(book, 'import { safeOneHopReturnPath } from "@/lib/one-hop-return-path.mjs";', "book return sanitizer");
  contains(book, 'return safeOneHopReturnPath(value, "/");', "book returns bounded route");
  contains(book, "const returnTo = getSafeReturnPath(query.from);", "book applies sanitizer to inbound context");
  contains(passport, 'return safeOneHopReturnPath(value, `/kitap/${slug}`);', "passport return sanitizer");
  contains(passport, "const backHref = safeReturnPath(query.from, slug);", "passport applies sanitizer to inbound context");
  contains(showcase, "const encodedRelatedBookReturnPath = encodeURIComponent(`/kitap/${work.slug}`);", "preexisting one-hop related-book behavior protected");
  contains(book, "index: !searchIndexExcluded", "public work detail remains indexable with contextual return path");
});

test("P1 genre detail skips redundant all-genres distinct query", () => {
  const library = source("src/features/public-discovery/library.ts");
  const genre = source("src/app/turler/[slug]/page.tsx");
  contains(library, "includeGenres = true", "catalogue pages still load genre filter options by default");
  contains(library, "const genreRowsQuery = includeGenres", "expensive distinct-genre query is optional");
  contains(library, "Promise.resolve([] as { genre: string | null }[])", "disabled genre list skips the SQL query");
  contains(genre, "false, // Genre-filter options are not displayed on this detail page.",
    "genre detail only opts out of unused genre filter data");
});

test("P1 genre SEO eligibility scans only the selected raw genre categories", () => {
  const library = source("src/features/public-discovery/library.ts");
  const genre = source("src/app/turler/[slug]/page.tsx");
  contains(library, "sourceGenres: string[]", "grouped genres retain raw stored source labels");
  contains(library, "sourceGenres: row.genre ? [row.genre] : []", "single genre keeps exact source label");
  contains(library, "existing.sourceGenres.push(row.genre)", "normalized collations preserve all source labels");
  contains(library, "async function getSearchIndexEligibleGenreSlugs(sourceGenres: string[])", "read path receives selected genre only");
  contains(library, "genre: { in: sourceGenres }", "eligibility query restricts SQL to only selected genres");
  contains(library, "if (isSearchIndexExcludedPublicWorkSlug(work.slug)) continue;", "QA and demo works stay excluded");
  contains(genre, "getSearchIndexEligibleGenreSlugs(genre.sourceGenres)", "detail supplies its selected genre's grouped stored values");
  notContains(library, "unstable_cache(", "publication changes are reflected without cross-request stale caching");
});


test("P1: public discovery menus and cards avoid speculative RSC prefetch while keeping crawlable hrefs", () => {
  // Measured live before change: Eserler 8, Yazarlar 17, Turler 22
  // automatic _rsc requests in mobile browser without any navigation click.
  const components = [
    ["src/features/public-discovery/PublicHubShell.tsx", 1],
    ["src/features/public-discovery/PublicWorkStream.tsx", 5],
    ["src/app/eserler/page.tsx", 27],
    ["src/app/yazarlar/page.tsx", 5],
    ["src/app/turler/page.tsx", 4],
    ["src/app/yazarlar/[publicId]/page.tsx", 5],
    ["src/app/turler/[slug]/page.tsx", 4],
  ];
  for (const [path, expected] of components) {
    const component = source(path);
    const links = [...component.matchAll(/<Link\b[^>]*>/gu)].map(([tag]) => tag);
    assert.equal(links.length, expected, path + " link count changed; review coverage");
    for (const tag of links) {
      assert.match(tag, /\bprefetch=\{false\}/u, path + " must disable automatic prefetch");
      assert.match(tag, /\bhref=/u, path + " must keep crawlable destinations");
    }
  }
});


test("Ahrefs P1: indexable discovery metadata has useful-length descriptions without changing robots/canonical", () => {
  const staticPages = [
    "src/app/eserler/page.tsx",
    "src/app/yazarlar/page.tsx",
    "src/app/turler/page.tsx",
    "src/app/eserler/yeni/page.tsx",
    "src/app/eserler/guncellenen/page.tsx",
  ];
  for (const path of staticPages) {
    const code = source(path);
    const desc = code.match(/const (?:pageDescription|description)\s*=\s*"([^"]+)"/u)?.[1];
    assert.ok(desc, path + " must retain a meta description");
    assert.ok(desc.length >= 140 && desc.length <= 160, path + " meta length " + desc.length);
    assert.match(code, /canonical:/u, path + " canonical policy remains defined");
    assert.match(code, /robots:/u, path + " indexability policy remains defined");
  }
  const author = source("src/app/yazarlar/[publicId]/page.tsx");
  const authorTemplate = author.split("const metaDescription = ")[1]?.split(";")[0].trim().slice(1, -1);
  assert.ok(authorTemplate);
  const authorSample = authorTemplate.replaceAll("$" + "{name}", "Arda Koral — Demo Yazar").replaceAll("$" + "{author.works.length}", "5");
  assert.ok(authorSample.length >= 140 && authorSample.length <= 160, "author sample length " + authorSample.length);
  assert.match(author, /robots: \{ index: hasIndexableWorks, follow: true \}/u);
  const genre = source("src/app/turler/[slug]/page.tsx");
  const genreTemplate = genre.split("const description =")[1]?.trim().split(";")[0].trim().slice(1, -1);
  assert.ok(genreTemplate);
  for (const label of ["Tez", "Psikolojik Roman"]) {
    const sample = genreTemplate.replaceAll("$" + "{genre.label}", label);
    assert.ok(sample.length >= 140 && sample.length <= 160, "genre " + label + " length " + sample.length);
  }
  assert.match(genre, /index: page === 1/u);
});


test("GSC crawl discovery: HTML site map links canonical public directories and indexable works' authors/genres", () => {
  const discoveryPage = source("src/app/site-haritasi/page.tsx");
  for (const href of [
    "/eserler",
    "/eserler/yeni",
    "/eserler/guncellenen",
    "/yazarlar",
    "/turler",
  ]) {
    assert.ok(
      discoveryPage.includes('href: "' + href + '"'),
      "HTML sitemap must expose canonical directory link: " + href,
    );
  }
  const sitemapPage = source("src/app/site-haritasi/page.tsx");
  contains(sitemapPage, "getPublicDiscoveryLinks()", "public sitemap discovers live works, authors and genres");
  contains(sitemapPage, "isSearchIndexExcludedPublicWorkSlug(work.slug)", "exclude demo-only works before adding links");
  contains(sitemapPage, "const eligibleGenreSlugs = new Set<string>()", "only independently indexable genres");
  contains(sitemapPage, "if (!authors.has(work.author.publicId))", "only published eligible authors");
  contains(sitemapPage, "publicDiscovery.authors.map((link)", "crawlable author profile anchors");
  contains(sitemapPage, "publicDiscovery.genres.map((link)", "crawlable genre landing anchors");
  contains(sitemapPage, "href: \"/yazarlar/\" + publicId", "author link canonical has no tracking query");
  contains(sitemapPage, "href: \"/turler/\" + genre.slug", "genre link canonical has no tracking query");
  notContains(sitemapPage, "?from=", "HTML sitemap must not multiply crawlable URLs via return parameters");
});


test("public JSON-LD lists honor search-index work eligibility", () => {
  const pages = [
    "src/app/eserler/page.tsx",
    "src/features/public-discovery/PublicWorkFeedPage.tsx",
    "src/app/turler/[slug]/page.tsx",
  ];

  for (const file of pages) {
    const content = source(file);
    contains(content,
      'import { isSearchIndexExcludedPublicWorkSlug } from "@/lib/public-content-safety";',
      `${file} must reuse XML sitemap work exclusions`);
    contains(content,
      "const searchEligibleSchemaWorks = library.works.filter(",
      `${file} must only emit eligible schema work references`);
    contains(content,
      "!isSearchIndexExcludedPublicWorkSlug(work.slug)",
      `${file} must exclude QA/demo work slugs`);
    contains(content,
      "itemListElement: searchEligibleSchemaWorks.map(",
      `${file} must not promote demo books to search engines`);
    notContains(content,
      "itemListElement: library.works.map(",
      `${file} must not publish raw catalogue pages as Book lists`);
  }

  for (const file of pages.slice(0, 2)) {
    contains(source(file), "numberOfItems: searchEligibleSchemaWorks.length",
      `${file} ItemList count must match its eligible entries`);
  }
});

test("indexable public genre JSON-LD excludes demo-only destinations while keeping user-facing genres", () => {
  const genrePage = source("src/app/turler/page.tsx");
  contains(genrePage, "getSearchIndexEligibleGenreSlugs(sourceGenres)", "one SEO eligibility lookup for public genre inventory");
  contains(genrePage, "buildIndexablePublicGenreSchemaItems(genres, eligibleGenreSlugs, baseUrl)", "indexable ItemList is generated from eligible genre slugs");
  contains(genrePage, "{genres.map((genre) => (", "demo genre discovery cards remain available to users");
  notContains(genrePage, "itemListElement: genres.map(", "indexable JSON-LD must not advertise unfiltered demo genres");

  const sample = [
    { slug: "distopya", label: "Distopya" },
    { slug: "roman", label: "Roman" },
    { slug: "fantastik", label: "Fantastik" },
    { slug: "oyku", label: "Öykü" },
  ];
  assert.deepEqual(
    buildIndexablePublicGenreSchemaItems(sample, new Set(["roman", "oyku"])),
    [
      { "@type": "ListItem", position: 1, name: "Roman", url: "https://ilkoku.com/turler/roman" },
      { "@type": "ListItem", position: 2, name: "Öykü", url: "https://ilkoku.com/turler/oyku" },
    ],
    "schema retains only search-eligible genre pages, with contiguous positions and canonical URLs",
  );
  assert.deepEqual(buildIndexablePublicGenreSchemaItems(sample, new Set()), [], "no real genre should emit zero schema items");
});

test("Ahrefs: public RSS omits all noindex test/demo works while retaining normal books", () => {
  const rss = source("src/app/eserler/rss.xml/route.ts");
  contains(rss,
    'import { isSearchIndexExcludedPublicWorkSlug } from "@/lib/public-content-safety";',
    "RSS uses the same approved search index exclusion policy as XML sitemap");
  contains(rss,
    "const works = (await getPublicWorkFeed()).filter(",
    "RSS filters the already-read public feed without risky Prisma predicates");
  contains(rss,
    "!isSearchIndexExcludedPublicWorkSlug(work.slug)",
    "RSS excludes demo-prefixed and explicitly noindexed work slugs");
  contains(rss,
    "const latestUpdate =",
    "RSS freshness is recomputed from eligible publications only");
  contains(rss,
    "const items = works",
    "RSS item list uses the search-eligible filtered works");
  contains(rss,
    '      const url = `${baseUrl}/kitap/${work.slug}`;',
    "RSS keeps the canonical links of real published works");
});
