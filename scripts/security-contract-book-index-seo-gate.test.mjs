import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = (relativePath) => readFileSync(join(ROOT, relativePath), "utf8");
const contains = (text, fragment, label) =>
  assert.ok(text.includes(fragment), `${label} must contain ${JSON.stringify(fragment)}`);
const notContains = (text, fragment, label) =>
  assert.ok(!text.includes(fragment), `${label} must not contain ${JSON.stringify(fragment)}`);

test("Book Index SEO gate has no invented default quality thresholds", () => {
  const gate = source("src/lib/book-index/seo-gate.ts");
  const env = source(".env.example");

  for (const key of [
    "BOOK_INDEX_SEO_MIN_COMPOSITE_SOURCES",
    "BOOK_INDEX_SEO_MIN_MATCH_COVERAGE_PERCENT",
    "BOOK_INDEX_SEO_MIN_HISTORY_DAYS",
    "BOOK_INDEX_SEO_MIN_TURKEY_ITEMS",
  ]) {
    contains(gate, key, `${key} gate input`);
    contains(env, `${key}=""`, `${key} intentionally unset default`);
  }

  contains(gate, '"policy_incomplete"', "incomplete policy state");
  contains(gate, 'BOOK_INDEX_SEO_GATE_ENABLED === "true"', "explicit gate enable");
  contains(gate, 'BOOK_INDEX_SEO_PUBLISH_ENABLED === "true"', "separate publication enable");
});

test("Book Index SEO gate requires evidence and a separate publication switch", () => {
  const gate = source("src/lib/book-index/seo-gate.ts");

  contains(gate, "observedCompositeSources", "storefront source evidence");
  contains(gate, "observedIndependentCompositeSources", "independent source evidence");
  contains(
    gate,
    "evidence.observedIndependentCompositeSources < policy.minCompositeSources!",
    "source threshold uses independent operator groups",
  );
  contains(gate, "matchCoveragePercent", "matching evidence");
  contains(gate, "historySpanDays", "history evidence");
  contains(gate, "turkeyItemCount", "Turkey result evidence");
  contains(gate, 'state === "eligible" && policy.publicationEnabled', "two-key publication gate");
  contains(gate, '"insufficient_evidence"', "evidence failure state");
});

test("Book Index public pages index usable content and keep quality-gate telemetry", () => {
  const access = source("src/lib/book-index/public-access.ts");
  const overview = source("src/app/en-cok-satanlar/page.tsx");
  const turkey = source("src/app/en-cok-satanlar/turkiye/page.tsx");
  const insight = source("src/app/en-cok-satanlar/[insight]/page.tsx");
  const world = source("src/app/en-cok-satanlar/dunya/page.tsx");
  const globalModel = source("src/lib/book-index/global-public-read-model.ts");
  const newReleases = source("src/app/yeni-cikanlar/page.tsx");
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const navigation = source("src/lib/public-site-navigation.ts");
  const header = source("src/components/layout/PublicSiteHeader.tsx");

  contains(
    access,
    "policy.enabled\n        && policy.publicationEnabled",
    "two-key indexed publication precondition",
  );
  contains(access, "if (!configured) return null;", "indexed publication fails closed before DB work");
  contains(
    access,
    "getBookIndexSoftLaunchPageContext",
    "route-only soft-launch context exists",
  );

  contains(
    overview,
    "getBookIndexSoftLaunchPageContext(100)",
    "overview metadata and page use the full Turkey publication evidence floor",
  );
  notContains(
    overview,
    "getBookIndexSoftLaunchPageContext(30)",
    "overview metadata must not truncate Turkey evidence below the publication threshold",
  );
  contains(
    overview,
    'noIndex: context.model.turkey.availability !== "available"',
    "overview noindexes unavailable Turkey data",
  );
  contains(
    overview,
    "searchIndexable ? (",
    "overview schema requires available content",
  );
  notContains(
    overview,
    "showInsightPages=",
    "overview no longer renders a duplicate trend-card surface",
  );
  notContains(
    overview,
    "getBookIndexInsights(",
    "overview no longer fetches trend data only for duplicate cards",
  );

  contains(
    turkey,
    "getBookIndexSoftLaunchPageContext(1200)",
    "Turkey metadata and page share the full request-scoped dataset",
  );
  assert.equal(
    turkey.match(/getBookIndexSoftLaunchPageContext\(1200\)/g)?.length,
    2,
    "Turkey metadata and page must use one cache key to avoid duplicate database reads",
  );
  notContains(
    turkey,
    "getBookIndexSoftLaunchPageContext(100)",
    "Turkey metadata must not trigger a second data model read",
  );

  contains(
    turkey,
    'context.model.turkey.availability !== "available"',
    "Turkey still requires usable data",
  );
  contains(
    turkey,
    'noIndex: context.model.turkey.availability !== "available"',
    "Turkey noindexes unavailable content",
  );
  contains(
    turkey,
    "searchIndexable ? (",
    "Turkey schema requires available content",
  );

  contains(
    insight,
    "getBookIndexSoftLaunchPageContext(100, false)",
    "trend routes retain full 100-row quality-gate evidence while omitting unused source observations",
  );
  assert.equal(
    insight.match(/getBookIndexSoftLaunchPageContext\(100, false\)/g)?.length,
    2,
    "metadata and page must share one request-scoped freshness/gate cache key",
  );
  contains(
    access,
    "evaluateBookIndexSeoGate(policy, {",
    "trend optimization cannot bypass the existing publication policy evaluation",
  );
  contains(
    access,
    "getBookIndexPublicReadModel(limit, false)",
    "only source observation payload is omitted, not Turkey rank evidence",
  );
  contains(
    insight,
    "noIndex: items.length === 0",
    "trend pages noindex empty lists",
  );
  notContains(
    insight,
    "if (!context) notFound();",
    "trend routes must not 404 only because the publication gate is closed",
  );
  notContains(
    insight,
    "if (items.length === 0) notFound();",
    "known trend routes stay reachable while data is temporarily empty",
  );
  contains(
    insight,
    "searchIndexable ? (",
    "trend schema requires real rows",
  );

  contains(world, "const loadGlobalBestsellerModel = cache(", "world list is shared between metadata and render");
  contains(world, "noIndex: !hasGlobalBestsellerContent(model)", "world list is noindexed without usable rows");
  contains(
    globalModel,
    'list.availability === "available" && list.items.length > 0',
    "world list needs at least one available source with rendered rows",
  );
  contains(newReleases, "const loadNewReleaseRows = cache(", "new releases are shared between metadata and render");
  contains(newReleases, "noIndex: rows.length === 0", "new releases are noindexed without usable rows");

  const view = source("src/features/book-index/public/BookIndexPublicView.tsx");
  const rankTable = source("src/features/book-index/public/BookIndexRankTable.tsx");
  contains(rankTable, '<table className={styles.rankingTable}>', "Turkey ranking uses a real table");
  for (const heading of [
    "Sıra",
    "Kitap",
    "Yazar",
    "Kitap satış kanalı",
    "Hareket",
  ]) {
    contains(rankTable, `<th scope="col">${heading}</th>`, `ranking table heading: ${heading}`);
  }
  contains(
    rankTable,
    "const showRank = !previousRow || previousRow.rank !== row.rank;",
    "source rank remains in every row while duplicate visible labels are collapsed",
  );
  contains(
    rankTable,
    'row.sources.map((source) => source.sourceName).join(" · ")',
    "same-rank sources are shown together",
  );
  notContains(`${view}\n${rankTable}`, "İlkOku Sırası", "no invented public rank heading");
  notContains(`${view}\n${rankTable}`, "Kaynak Sayısı", "no composite source-count column");
  contains(rankTable, "rowMovementLabel(row)", "movement uses verified source snapshot history");
  notContains(
    view,
    'id="insight-pages-heading"',
    "overview duplicate trends section stays removed",
  );
  notContains(
    view,
    "getPublishedBookIndexInsightPages",
    "overview no longer materializes duplicate trend cards",
  );

  contains(
    sitemap,
    'import { getBookIndexSoftLaunchPageContext } from "@/lib/book-index/public-access";',
    "sitemap now reads the available public model",
  );
  contains(sitemap, "async function loadBookIndexSitemapEntries()", "isolated sitemap gate helper");
  contains(
    sitemap,
    "Promise.allSettled([",
    "sitemap checks independent data-backed book collections without one failure suppressing the others",
  );
  contains(
    sitemap,
    "getBookIndexSoftLaunchPageContext(100)",
    "sitemap uses Turkey index content availability",
  );
  contains(
    sitemap,
    "getGlobalBestsellerReadModel(100)",
    "sitemap checks current world list data",
  );
  contains(
    sitemap,
    "hasGlobalBestsellerContent(globalResult.value)",
    "sitemap publishes world list only when a source has actual rows",
  );
  contains(
    sitemap,
    "getTurkeyNewReleaseRows(500)",
    "sitemap checks current new-release rows",
  );
  contains(
    sitemap,
    "newReleaseResult.value.length > 0",
    "sitemap publishes new releases only when rows exist",
  );
  const discoveryStart = sitemap.indexOf("const staticDiscoveryEntries");
  const fallbackStart = sitemap.indexOf("const staticFallbackEntries", discoveryStart);
  assert.ok(discoveryStart >= 0 && fallbackStart > discoveryStart, "static discovery and fallback boundaries must exist");
  const discoveryBlock = sitemap.slice(discoveryStart, fallbackStart);
  notContains(discoveryBlock, "/en-cok-satanlar/dunya", "world bestseller route is not unconditionally in sitemap");
  notContains(discoveryBlock, "/yeni-cikanlar", "new-release route is not unconditionally in sitemap");

  notContains(
    header,
    "getBookIndexPublicPageContext",
    "public header remains independent from the SEO publication gate",
  );

  const staticFallbackStart = sitemap.indexOf("const staticFallbackEntries");
  const fallbackEnd = sitemap.indexOf("type CmsSitemapRow", staticFallbackStart);
  assert.ok(staticFallbackStart >= 0 && fallbackEnd > staticFallbackStart, "static fallback block must exist");
  const fallbackBlock = sitemap.slice(staticFallbackStart, fallbackEnd);
  notContains(
    fallbackBlock,
    "/en-cok-satanlar",
    "database/error fallback must never publish Book Index",
  );
  notContains(
    fallbackBlock,
    "/yeni-cikanlar",
    "database/error fallback must never publish empty new-release page",
  );
  notContains(navigation, "/en-cok-satanlar", "public navigation remains closed during soft launch");
});



test("Book Index admin shows SEO gate evidence without publishing", () => {
  const page = source("src/app/admin/kitap-endeksi/page.tsx");
  const sitemap = source("src/lib/seo/sitemap-data.ts");
  const navigation = source("src/lib/public-site-navigation.ts");

  contains(page, "getBookIndexSeoGateSnapshot", "admin reads SEO gate snapshot");
  contains(page, "SEO kalite kapısı", "admin SEO gate card");
  contains(page, "SEO gate kanıtı", "admin evidence table");
  contains(page, "Bağımsız işletmeci", "independent operator evidence label");
  contains(
    page,
    "seoGate.evidence.observedIndependentCompositeSources",
    "admin shows the same independent operator evidence used by the gate",
  );
  contains(page, "Master eşleşme", "matching evidence");
  contains(page, "Tüm listeler · Master eşleşme", "overall matching metric is labelled as all lists");
  contains(page, "Türkiye Endeksi · Master eşleşme", "SEO gate matching metric is labelled as Turkey Index");
  contains(page, "Tarihsel kapsam", "history evidence");
  contains(page, "Türkiye Endeksi kayıt", "Turkey result evidence");
  contains(page, "Publish switch", "separate publication state");
  contains(page, "Public kapalı", "truthful default public state");

  contains(sitemap, "loadBookIndexSitemapEntries", "admin visibility does not change sitemap availability checks");
  notContains(navigation, "/en-cok-satanlar", "admin status does not publish navigation");
});


test("Book Index SEO gate source threshold cannot be inflated by sibling storefronts", () => {
  const gate = source("src/lib/book-index/seo-gate.ts");

  contains(
    gate,
    "readiness.observedCompositeIndependenceGroups",
    "gate evidence derives independent operator groups from readiness",
  );
  const access = source("src/lib/book-index/public-access.ts");
  contains(
    access,
    "readiness.observedCompositeIndependenceGroups",
    "public route gate uses the same independent source evidence",
  );
  notContains(
    gate,
    "if (evidence.observedCompositeSources < policy.minCompositeSources!)",
    "storefront count does not satisfy the source quality threshold",
  );
});


test("Turkey SEO match coverage ignores non-composite external books", () => {
  const gate = source("src/lib/book-index/seo-gate.ts");
  const access = source("src/lib/book-index/public-access.ts");

  contains(
    gate,
    "matchCoveragePercent: readiness.latestCompositeMatchCoveragePercent",
    "SEO gate uses latest Turkey composite match coverage",
  );
  contains(
    access,
    "matchCoveragePercent: readiness.latestCompositeMatchCoveragePercent",
    "public route gate uses latest Turkey composite match coverage",
  );
  notContains(
    gate,
    "matchCoveragePercent: readiness.matchCoveragePercent",
    "global and non-composite unmatched books cannot dilute SEO gate evidence",
  );
  notContains(
    access,
    "matchCoveragePercent: readiness.matchCoveragePercent",
    "global and non-composite unmatched books cannot dilute public gate evidence",
  );
});


test("internal readiness SEO gate uses Turkey composite match coverage", () => {
  const route = source("src/app/api/internal/book-index-readiness/route.ts");

  contains(
    route,
    "matchCoveragePercent: readiness.latestCompositeMatchCoveragePercent",
    "internal readiness SEO gate uses Turkey composite match coverage",
  );
});


test("SEO history evidence uses the minimum Turkey composite source history floor", () => {
  const gate = source("src/lib/book-index/seo-gate.ts");
  const access = source("src/lib/book-index/public-access.ts");
  const route = source("src/app/api/internal/book-index-readiness/route.ts");

  contains(
    gate,
    'readiness: Pick<BookIndexReadinessSnapshot, "minimumSourceHistorySpanHours">',
    "SEO history helper is scoped to the composite source history floor",
  );
  contains(
    gate,
    "Math.floor(readiness.minimumSourceHistorySpanHours / 24)",
    "SEO history days derive from the least mature composite source",
  );
  contains(
    gate,
    "historySpanDays: getBookIndexSeoHistorySpanDays(readiness)",
    "direct SEO gate snapshot uses the composite history floor",
  );
  contains(
    access,
    "historySpanDays: getBookIndexSeoHistorySpanDays(readiness)",
    "public page gate uses the composite history floor",
  );
  contains(
    route,
    "historySpanDays: getBookIndexSeoHistorySpanDays(readiness)",
    "readiness API SEO gate uses the composite history floor",
  );
  notContains(
    gate,
    "historySpanDays: readiness.historySpanDays",
    "all-observation history cannot satisfy the SEO gate",
  );
  notContains(
    access,
    "historySpanDays: readiness.historySpanDays",
    "public gate cannot use unrelated global/new-release history",
  );
});

test("Public SEO gate uses a bounded parity read instead of full admin readiness", () => {
  const evidence = source("src/lib/book-index/public-readiness.ts");
  const publicAccess = source("src/lib/book-index/public-access.ts");
  const fullReadiness = source("src/lib/book-index/readiness.ts");

  for (const query of [evidence, fullReadiness]) {
    contains(query, 'active: true,', "only active composite lists");
    contains(query, 'includeInComposite: true,', "only composite lists");
    contains(query, 'includeInTurkeyIndex: true, status: "active"', "same Turkey source filter");
    contains(query, 'status: { in: ["success", "no_change"] }', "same latest valid snapshots");
    contains(query, 'orderBy: { startedAt: "desc" }', "latest successful snapshot");
    contains(query, 'take: 1', "one recent snapshot per list");
    contains(query, 'by: ["listId"]', "history per composite list");
    contains(query, '_min: { startedAt: true }', "source history starts at earliest successful run");
    contains(query, '_max: { startedAt: true }', "source history ends at latest successful run");
  }

  contains(evidence, 'const latestCompositeBooks = new Map<string, boolean>()',
    "match coverage deduplicates external book identities");
  contains(evidence, 'latestCompositeBooks.set(book.id, Boolean(book.masterBookId))',
    "match eligibility comes from masterBookId");
  contains(evidence, 'Math.round((matchedCount / latestCompositeBooks.size) * 1000) / 10',
    "same one-decimal match coverage");
  contains(evidence, 'const compositeRegistrySourceCodes',
    "minimum history includes composite registry sources without snapshots");
  contains(evidence, 'if (!history?.first || !history.last) return 0',
    "missing source history must fail the floor closed");
  contains(evidence, '3_600_000', "source history stays measured in hours");
  contains(evidence, 'minimumSourceHistorySpanHours',
    "original gate history threshold is unchanged");

  contains(publicAccess, 'getBookIndexPublicReadinessSnapshot()',
    "only public evidence selects lean readiness");
  notContains(publicAccess, 'getBookIndexReadinessSnapshot()',
    "no admin-scale readiness queries on public pages");
  contains(publicAccess, 'getBookIndexPublicReadModel(limit)',
    "book rankings remain fresh per request");
  contains(publicAccess, 'getBookIndexSeoHistorySpanDays(readiness)',
    "history eligibility remains unchanged");
  contains(publicAccess, 'turkeyItemCount: model.turkey.items.length',
    "publication still depends on live Turkey results");
  contains(fullReadiness, 'export async function getBookIndexReadinessSnapshot()',
    "full admin readiness is preserved");
});

test("Book Index public SEO evidence is briefly cached without caching live book listings", () => {
  const access = source("src/lib/book-index/public-access.ts");
  contains(access, 'import { unstable_cache } from "next/cache";', "supported Next.js database cache");
  contains(access, '["ilkoku-book-index-public-seo-evidence-v2"]', "separate public evidence cache key");
  contains(access, "{ revalidate: 30 }", "readiness evidence expires after 30 seconds");
  contains(access, "const readiness = await getBookIndexPublicReadinessSnapshot();", "real SEO readiness still determines the gate");
  contains(access, "getCachedPublicBookIndexSeoEvidence()", "public routes reuse one bounded evidence snapshot");
  contains(access, "getBookIndexPublicReadModel(limit)", "public book list remains fresh per request");
  contains(access, "turkeyItemCount: model.turkey.items.length", "SEO gate keeps live Turkey book count");
  contains(access, "if (!context.gate.canPublish) return null;", "SEO gate remains fail closed");
  const pageScope = access.slice(access.indexOf("async function buildBookIndexPageContext("), access.indexOf("export const getBookIndexPublicPageContext"));
  notContains(pageScope, "getBookIndexReadinessSnapshot()", "public path must not directly recalculate heavy readiness every request");
});
