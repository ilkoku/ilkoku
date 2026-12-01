import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { makePerformanceSummary } from "./seo-mobile-lighthouse-report.mjs";
import { diagnoseLcpEvidence } from "./seo-mobile-lighthouse-comparison.mjs";

const workflow = fs.readFileSync(".github/workflows/seo-mobile-lighthouse-baseline.yml", "utf8");
const src = fs.readFileSync("scripts/seo-mobile-lighthouse-report.mjs", "utf8");

const good = {
  requestedUrl: "https://ilkoku.com/",
  finalDisplayedUrl: "https://ilkoku.com/",
  fetchTime: "2026-10-13T17:00:00.000Z",
  configSettings: { formFactor: "mobile" },
  categories: { performance: { score: 0.74 } },
  audits: {
    "largest-contentful-paint": { numericValue: 7700 },
    "first-contentful-paint": { numericValue: 1400 },
    "total-blocking-time": { numericValue: 160 },
    "cumulative-layout-shift": { numericValue: 0.03 },
    "speed-index": { numericValue: 2800 },
    "render-blocking-resources": { details: { type: "opportunity", overallSavingsMs: 900 }, title: "Blocking styles" },
  },
};

test("Reads mobile metrics precisely without substituting field data", () => {
  const d = makePerformanceSummary(good);
  assert.equal(d.performanceScore, 74);
  assert.equal(d.lcpMs, 7700);
  assert.equal(d.fcpMs, 1400);
  assert.equal(d.tbtMs, 160);
  assert.equal(d.cls, 0.03);
  assert.equal(d.opportunities[0].savingMs, 900);
  assert.match(d.source, /lab/u);
});

test("Reports nested Lighthouse LCP element and token-safe Gateway transfer footprint", () => {
  const details = {
    type: "list",
    items: [
      { type: "table", items: [{ node: { type: "node", selector: ".nx-hero__art img" } }] },
      { type: "table", items: [{ label: "TTFB", timing: 510 }] },
    ],
  };
  const measured = makePerformanceSummary({
    ...good,
    audits: {
      ...good.audits,
      "lcp-breakdown-insight": { details },
      "network-requests": {
        details: { items: [
          { resourceType: "Script", url: "https://ilkoku.com/1q6z/", transferSize: 130214 },
          { resourceType: "Script", url: "https://ilkoku.com/1q6z/sensitive-token", transferSize: 189212 },
          { resourceType: "Image", url: "https://ilkoku.com/_next/image", transferSize: 34000 },
        ] },
      },
    },
  });
  assert.deepEqual(measured.lcpElements, [".nx-hero__art img"]);
  assert.equal(measured.gatewayScriptRequests, 2);
  assert.equal(measured.gatewayTransferBytes, 319426);
  assert.equal(JSON.stringify(measured).includes("sensitive-token"), false);
});

test("Below-fold history illustrations never compete with the hero LCP image", () => {
  const history = fs.readFileSync("src/features/homepage/history-670.tsx", "utf8");
  assert.match(history, /src=\{card\.image\}[^>]*loading="lazy" fetchPriority="low"/u);
  assert.match(history, /className="nx-now__scene"[\s\S]*?loading="lazy"\s+fetchPriority="low"/u);
});

test("Fails closed when Lighthouse inspected wrong site, desktop or missing LCP", () => {
  assert.throws(() => makePerformanceSummary({ ...good, finalDisplayedUrl: "https://other.example/" }));
  assert.throws(() => makePerformanceSummary({ ...good, configSettings: { formFactor: "desktop" } }));
  assert.throws(() => makePerformanceSummary({ ...good, audits: { ...good.audits, "largest-contentful-paint": {} } }));
  assert.throws(() => makePerformanceSummary({ ...good, runtimeError: { code: "PAGE_HUNG" } }));
});


test("LCP hero is the only prioritized image; visible site logo remains eager", () => {
  const header = fs.readFileSync("src/components/layout/PublicSiteHeader.tsx", "utf8");
  const hero = fs.readFileSync("src/features/homepage/HomepageExperience.tsx", "utf8");
  assert.equal((header.match(/loading="eager"/gu) || []).length, 2, "Both logo sources remain eagerly loaded");
  assert.doesNotMatch(header, /\bpriority\b/u, "Header logo must not compete with LCP preload");
  assert.match(hero, /fill priority fetchPriority="high"/u, "LCP illustration retains preload and high priority");
});

test("Mobile LCP hero retains priority and the current bounded responsive image configuration", () => {
  const hero = fs.readFileSync("src/features/homepage/HomepageExperience.tsx", "utf8");
  const nextConfig = fs.readFileSync("next.config.ts", "utf8");
  // The 2026-11-24 mobile layout widened the image to 94vw and selected quality 60.
  // Keep the exact current responsive configuration and priority as a regression
  // contract. The separate live Lighthouse run measures its actual cost; a
  // source assertion alone cannot establish that performance has improved.
  assert.ok(hero.includes('fill priority fetchPriority="high" quality={60}'),
    "The mobile hero retains priority with the current quality-60 variant");
  assert.ok(hero.includes('sizes="(max-width: 480px) 94vw, (max-width: 900px) 100vw, 48vw"'),
    "Mobile hero must request the current responsive image width");
  assert.ok(nextConfig.includes('qualities: [45, 60, 75]'),
    "Next.js image optimization must permit the selected quality");
  for (const changed of ["next.config.ts", "src/features/homepage/HomepageExperience.tsx"]) {
    assert.ok(workflow.includes(changed), changed + " must trigger Lighthouse on main");
  }
});

test("No speculative Next.js route prefetch on homepage marketing and guarded navigation", () => {
  const homepage = fs.readFileSync("src/features/homepage/HomepageExperience.tsx", "utf8");
  const header = fs.readFileSync("src/components/layout/PublicSiteHeader.tsx", "utf8");
  const navigation = fs.readFileSync("src/components/layout/PublicHeaderNavigation.tsx", "utf8");
  assert.match(homepage, /<Link\s+prefetch=\{false\}\s+href=\{role\.href\}/u, "Role registration cards do not prefetch");
  assert.match(homepage, /<Link prefetch=\{false\} href=\{primaryHref\}/u, "Hero primary CTA does not prefetch");
  assert.match(homepage, /<Link prefetch=\{false\} href=\{secondaryHref\}/u, "Hero secondary CTA does not prefetch");
  assert.match(header, /<Link\s+prefetch=\{false\}\s+className="public-site-header__brand"/u, "Home logo does not prefetch current route");
  assert.match(navigation, /<Link\s+prefetch=\{false\}\s+href=\{link\.href\}/u, "Opening mega menu does not prefetch every destination");
  assert.match(navigation, /<Link\s+prefetch=\{false\}\s+className="public-site-header__menu-trigger"/u, "Direct public menu links do not prefetch guarded routes");
  assert.match(navigation, /<Link\s+prefetch=\{false\}\s+className="public-site-header__mobile-category"/u, "Mobile menu links do not prefetch guarded routes");
});

test("Above-fold hero icons reuse inline SVG without extra role-image downloads", () => {
  const css = fs.readFileSync("src/features/homepage/preview.css", "utf8");
  const home = fs.readFileSync("src/features/homepage/HomepageExperience.tsx", "utf8");
  const lightTheme = fs.readFileSync("src/app/home-apple-soft.css", "utf8");
  assert.ok(lightTheme.includes(".homepage-live .nx-hero .nx-eyebrow > svg"), "Light theme must style the inline hero icon");
  assert.equal(lightTheme.includes(".homepage-live .nx-hero .nx-eyebrow::before"), false, "No legacy image pseudo-icon styling");
  assert.match(css, /\.nx-hero \.nx-eyebrow > svg \{ display: block;/u);
  assert.match(css, /\.nx-hero__proof svg \{ display: block;/u);
  assert.doesNotMatch(css, /\.nx-hero \.nx-eyebrow::before/u);
  assert.doesNotMatch(css, /\.nx-hero__proof span::before/u);
  assert.match(home, /<LandingIcon name="book" \/>/u);
  for (const icon of ["shield", "editor", "publisher"]) {
    assert.ok(home.includes('<LandingIcon name="' + icon + '" />'), "Hero proof renders inline " + icon + " icon");
  }
});



test("editor workspace styles load only with authenticated AppShell or explicit editor invitation", () => {
  const globalStyles = fs.readFileSync("src/app/globals.css", "utf8");
  const shell = fs.readFileSync("src/components/layout/AppShell.tsx", "utf8");
  const invitation = fs.readFileSync("src/app/editor-daveti/[token]/page.tsx", "utf8");
  const editorStyles = fs.readFileSync("src/features/editor-workspace/editor-workspace.css", "utf8");
  const route = fs.readFileSync("src/app/editor/incelemeler/page.tsx", "utf8");
  assert.ok(!globalStyles.includes('@import "../features/editor-workspace/editor-workspace.css";'),
    "Public routes must not include authenticated editor CSS in global styles");
  assert.ok(shell.includes('import "@/features/editor-workspace/editor-workspace.css";'),
    "Authenticated editor workspace remains styled through shared AppShell");
  assert.ok(invitation.includes('import "@/features/editor-workspace/editor-workspace.css";'),
    "External second-editor invitation remains styled without AppShell");
  assert.ok(route.includes("<AppShell"), "Editor review route still uses AppShell");
  assert.ok(editorStyles.includes(".editor-workspace"), "Editor layout CSS remains intact");
  assert.ok(editorStyles.includes(".professional-review-tools"),
    "External invitation and professional review CSS remains intact");
  for (const changed of [
    "src/app/globals.css",
    "src/components/layout/AppShell.tsx",
  ]) {
    assert.ok(workflow.includes(changed), changed + " must trigger mobile Lighthouse");
  }
});

test("Writer creation/editor CSS is owned by NewWorkFlow instead of public global CSS", () => {
  const globalStyles = fs.readFileSync("src/app/globals.css", "utf8");
  const flow = fs.readFileSync("src/features/writer/components/NewWorkFlow.tsx", "utf8");
  const writerStyles = fs.readFileSync("src/features/writer/writer-flow.css", "utf8");
  const dashboard = fs.readFileSync("src/features/dashboard/components/WriterDashboard.tsx", "utf8");
  const workspace = fs.readFileSync("src/features/works/components/WorksWorkspace.tsx", "utf8");
  const continuePage = fs.readFileSync("src/app/yazmaya-devam/page.tsx", "utf8");
  const writerPage = fs.readFileSync("src/app/yazar/page.tsx", "utf8");
  const worksPage = fs.readFileSync("src/app/eserlerim/page.tsx", "utf8");
  assert.doesNotMatch(globalStyles, /@import "\.\.\/features\/writer\/writer-flow\.css";/u,
    "Public routes must not load writer creation, editor or publication styles");
  assert.match(flow, /import "\.\.\/writer-flow\.css";/u,
    "All NewWorkFlow consumers load the original stylesheet with their component");
  for (const selector of [".flow-layer", ".writer-screen", ".writer-toolbar", ".writer-chapters",
    ".writer-canvas", ".publish-preview", ".publish-success", ".writer-brand"]) {
    assert.ok(writerStyles.includes(selector), selector + " authoring rules must remain intact");
  }
  assert.match(dashboard, /import \{ NewWorkFlow \} from "@\/features\/writer\/components\/NewWorkFlow";/u);
  assert.match(workspace, /import \{ NewWorkFlow \} from "@\/features\/writer\/components\/NewWorkFlow";/u);
  assert.match(continuePage, /import \{ NewWorkFlow \} from "@\/features\/writer\/components\/NewWorkFlow";/u);
  assert.match(writerPage, /<WriterDashboard/u, "Writer home must mount the writer workflow");
  assert.match(worksPage, /<WorksWorkspace/u, "Works workspace must mount the writer workflow");
  for (const changed of ["src/app/globals.css", "src/features/writer/components/NewWorkFlow.tsx"]) {
    assert.ok(workflow.includes(changed), changed + " must trigger post-merge mobile Lighthouse");
  }
});

test("Feedback styles load with the private workspace, never the public global CSS", () => {
  const globalStyles = fs.readFileSync("src/app/globals.css", "utf8");
  const feedbackWorkspace = fs.readFileSync("src/features/feedback/components/FeedbackWorkspace.tsx", "utf8");
  const feedbackPage = fs.readFileSync("src/app/geri-bildirimler/page.tsx", "utf8");
  const feedbackCSS = fs.readFileSync("src/features/feedback/feedback.css", "utf8");
  assert.ok(!globalStyles.includes('features/feedback/feedback.css'),
    "Public homepage should not ship private feedback styles");
  assert.ok(feedbackWorkspace.includes('import "../feedback.css";'),
    "Feedback workspace must load its own dialog and card rules");
  assert.ok(feedbackPage.includes("<FeedbackWorkspace"),
    "Private feedback route must mount the styled workspace");
  for (const selector of [".feedback-workspace", ".feedback-dialog", ".feedback-entry", ".feedback-professional-dialog"]) {
    assert.ok(feedbackCSS.includes(selector), selector + " must stay styled");
  }
  for (const changed of ["src/app/globals.css", "src/features/feedback/components/FeedbackWorkspace.tsx"]) {
    assert.ok(workflow.includes(changed), changed + " must trigger performance smoke on main");
  }
});

test("private profile stylesheet is loaded by both account pages, not the public global layout", () => {
  const globalStyles = fs.readFileSync("src/app/globals.css", "utf8");
  const profileStyles = fs.readFileSync("src/features/profile/profile.css", "utf8");
  for (const accountPage of [
    "src/app/hesabim/page.tsx",
    "src/app/hesabim/log/page.tsx",
  ]) {
    const page = fs.readFileSync(accountPage, "utf8");
    assert.ok(
      page.includes('import "@/features/profile/profile.css";'),
      accountPage + " must explicitly import its account styling",
    );
  }
  assert.ok(
    !globalStyles.includes('@import "../features/profile/profile.css";'),
    "Public home must not load private account page styles",
  );
  assert.ok(profileStyles.includes(".account-shell"), "Original account layout rules stay intact");
  assert.ok(profileStyles.includes(".profile-page"), "Original profile page rules stay intact");
  assert.ok(workflow.includes("src/app/globals.css"), "Global CSS modifications must trigger mobile Lighthouse");
});

test("writer dashboard stylesheet is scoped to authenticated writer route, not public homepage", () => {
  const globalStyles = fs.readFileSync("src/app/globals.css", "utf8");
  const writerPage = fs.readFileSync("src/app/yazar/page.tsx", "utf8");
  const dashboardStyles = fs.readFileSync("src/features/dashboard/dashboard.css", "utf8");
  assert.doesNotMatch(globalStyles, /@import "\.\.\/features\/dashboard\/dashboard\.css"/u,
    "Public page CSS must not load authenticated writer dashboard styling");
  assert.match(writerPage, /import "@\/features\/dashboard\/dashboard\.css";/u,
    "Writer dashboard continues to receive its original stylesheet");
  assert.match(writerPage, /<WriterDashboard/u, "CSS scope stays tied to the actual writer dashboard route");
  assert.match(dashboardStyles, /\.dashboard__main\s*\{/u,
    "Writer dashboard stylesheet retains its real desktop styles");
  for (const changed of ["src/app/globals.css", "src/app/yazar/page.tsx"]) {
    assert.ok(workflow.includes(changed), changed + " must trigger post-merge Lighthouse mobile measurement");
  }
});

test("Homepage CSS remains route-scoped while reusable footer CSS travels with the common footer", () => {
  const layout = fs.readFileSync("src/app/layout.tsx", "utf8");
  const homepage = fs.readFileSync("src/app/page.tsx", "utf8");
  const sharedFooter = fs.readFileSync("src/features/homepage/live-footer.tsx", "utf8");
  const homepageOnly = [
    "landing-theme.css",
    "landing-role-icons.css",
    "landing-header-pro.css",
    "landing-account-bubble.css",
  ];
  const sharedFooterStyles = ["nasil-calisir/public-trust-footer.css"];
  for (const filename of homepageOnly) {
    const importStatement = 'import "./' + filename + '";';
    assert.ok(homepage.includes(importStatement), filename + " must load on the home route");
    assert.equal(layout.includes(importStatement), false, filename + " must not be loaded globally");
    const content = fs.readFileSync("src/app/" + filename, "utf8");
    assert.match(content, /\.landing-page\b/u, filename + " must remain scoped to the landing surface");
  }
  for (const filename of sharedFooterStyles) {
    const importStatement = 'import "@/app/' + filename + '";';
    assert.ok(sharedFooter.includes(importStatement),
      filename + " must load with LiveHomepageFooter on every public page");
    assert.ok(!homepage.includes('import "./' + filename + '";'),
      filename + " must not be homepage-only");
    assert.ok(!layout.includes('import "./' + filename + '";'),
      filename + " must not globally affect non-footer pages");
    const content = fs.readFileSync("src/app/" + filename, "utf8");
    assert.match(content, /\.public-trust-footer\b/u, filename + " must scope styles to the one shared public footer");
  }
  for (const monitored of [
    "src/app/layout.tsx",
    "src/app/page.tsx",
    "src/app/landing-*.css",
  ]) {
    assert.ok(workflow.includes(monitored), monitored + " must trigger a one-shot mobile Lighthouse sample after release");
  }
  assert.ok(layout.includes('import "./globals.css";'), "Shared CSS stays global");
  assert.ok(layout.includes('import "./site-contact-links.css";'), "Shared contact CSS stays global");
});

test("Lab audit runs once, outside Hostinger, never load-tests or modifies SEO policy", () => {
  for (const token of ["workflow_dispatch:", "on:", "npx --yes lighthouse@", "--form-factor=mobile", "--only-categories=performance", "WAF circuit breaker", "if: always()"]) {
    assert.ok(workflow.includes(token), "Expected low-load contract: " + token);
  }
  assert.doesNotMatch(workflow, /schedule:|workflow_run:|k6 |npm run deploy|prisma|git push/u);
  assert.match(src, /MOBILE_LIGHTHOUSE/u);
  assert.match(src, /Lighthouse simulated mobile lab run/u);
});

test("Reader and editor-specific CSS never ships from the public global stylesheet", () => {
  const shared = fs.readFileSync("src/app/globals.css", "utf8");
  const readerLayout = fs.readFileSync("src/app/oku/layout.tsx", "utf8");
  const editorLayout = fs.readFileSync("src/app/editorler/layout.tsx", "utf8");
  const readerStyles = fs.readFileSync("src/features/reading/reading.css", "utf8");
  const editorStyles = fs.readFileSync("src/features/editors/editors.css", "utf8");
  for (const cssPath of ["features/reading/reading.css", "features/editors/editors.css"]) {
    assert.ok(!shared.includes(cssPath), cssPath + " must not load on the public homepage");
  }
  assert.ok(readerLayout.includes('import "@/features/reading/reading.css";'), "All /oku routes keep reader styling");
  assert.ok(editorLayout.includes('import "@/features/editors/editors.css";'), "Editor directory/profile routes keep styling");
  assert.ok(editorLayout.includes('import "./public-editors.css";'), "Public editor additions remain loaded");
  for (const selector of [".reading-page", ".reader-topbar", ".reading-layout", ".reading-cover"]) {
    assert.ok(readerStyles.includes(selector), selector + " must remain present");
  }
  for (const selector of [".editors-page", ".editors-topbar", ".editor-profile-hero", ".editor-directory"]) {
    assert.ok(editorStyles.includes(selector), selector + " must remain present");
  }
  for (const route of ["src/app/oku/[slug]/[chapterSlug]/page.tsx", "src/app/oku/[slug]/sayfa/[itemId]/page.tsx", "src/app/editorler/page.tsx", "src/app/editorler/[slug]/page.tsx"]) {
    assert.ok(fs.existsSync(route), route + " must be covered by its route layout");
  }
  for (const path of ["src/app/globals.css", "src/app/oku/layout.tsx", "src/app/editorler/layout.tsx"]) {
    assert.ok(workflow.includes(path), "CSS relocation must trigger main Lighthouse: " + path);
  }
});


test("Author workspace CSS is route-scoped to both authenticated writing layouts", () => {
  const globalCss = fs.readFileSync("src/app/globals.css", "utf8");
  const worksLayout = fs.readFileSync("src/app/eserlerim/layout.tsx", "utf8");
  const writingLayout = fs.readFileSync("src/app/yazmaya-devam/layout.tsx", "utf8");
  const workspaceCss = fs.readFileSync("src/features/works/works-workspace.css", "utf8");
  assert.ok(!globalCss.includes("features/works/works-workspace.css"),
    "Public homepage must not load private works workspace styles");
  for (const [route, layout] of [["/eserlerim", worksLayout], ["/yazmaya-devam", writingLayout]]) {
    assert.ok(layout.startsWith('import "@/features/works/works-workspace.css";'),
      route + " loads shared author workspace CSS ahead of its writer theme overrides");
  }
  for (const selector of [".works-workspace", ".workspace-work-card", ".workspace-cover-upload", ".continue-writing"]) {
    assert.ok(workspaceCss.includes(selector), selector + " must remain styled");
  }
  for (const changed of ["src/app/globals.css", "src/app/eserlerim/layout.tsx", "src/app/yazmaya-devam/layout.tsx"]) {
    assert.ok(workflow.includes(changed), changed + " must trigger post-deploy Lighthouse");
  }
});


test("three-run Lighthouse validates the live commit rather than a stale CSS/JS fingerprint", () => {
  const comparison = fs.readFileSync("scripts/seo-mobile-lighthouse-comparison.mjs", "utf8");
  const workflow = fs.readFileSync(".github/workflows/seo-mobile-lighthouse-comparison.yml", "utf8");
  assert.match(comparison, /servedCommitSha !== expectedCommitSha/u);
  assert.match(comparison, /execFileSync\("git", \["merge-base", "--is-ancestor"/u);
  assert.match(comparison, /execFileSync\("git", \["diff", "--name-only"/u);
  assert.match(comparison, /unpublishedAppChanges/u);
  assert.match(comparison, /VERIFIED_EQUIVALENT_LIVE_BUILD/u);
  assert.match(workflow, /fetch-depth: 0/u);
  assert.match(comparison, /VERIFIED_LIVE_COMMIT/u);
  assert.doesNotMatch(comparison, /LEGACY_HOMEPAGE_CSS|PREVIOUS_THREE_RUN_CSS_MEDIAN/u);
  assert.match(workflow, /EXPECTED_COMMIT_SHA:/u);
  assert.match(workflow, /ilkoku\.com\/api\/build-info/u);
  assert.match(workflow, /for i in 1 2 3/u);
  assert.match(workflow, /"403".*"429"|403".*"429"/u);
  assert.match(comparison, /three independent simulated mobile lab runs/u);
});


test("three-run LCP report distinguishes simulated model from observed browser timings", () => {
  const comparison = fs.readFileSync("scripts/seo-mobile-lighthouse-comparison.mjs", "utf8");
  for (const token of [
    "observedLargestContentfulPaint", "observedLcpMs", "lcpSimulatedPhasesMs",
    'phaseMs("TTFB")', 'phaseMs("Load Delay")',
    'phaseMs("Load Time")', 'phaseMs("Render Delay")',
    "heroImageTransferBytes", "gatewayScriptTransferBytes",
    "NOT real-user CrUX data",
  ]) {
    assert.ok(comparison.includes(token), "Required mobile LCP diagnostic: " + token);
  }
  assert.ok(comparison.includes("run.observedLcpMs"), "Evidence must be printed in the Actions report");
});


test("LCP reporter distinguishes observed image requests from simulated load-delay phases", () => {
  const audits = {
    "largest-contentful-paint-element": {
      details: { items: [{ type: "table", items: [
        { node: { selector: "section#hakkimizda .nx-hero__art img" } },
      ] }] },
    },
    "lcp-discovery-insight": { details: { items: [{
      type: "checklist",
      items: {
        priorityHinted: { value: true },
        requestDiscoverable: { value: true },
        eagerlyLoaded: { value: true },
      },
    }] } },
    "render-blocking-resources": {
      numericValue: 150,
      details: { items: [
        { url: "https://ilkoku.com/_next/static/css/a.css" },
        { url: "https://ilkoku.com/_next/static/css/b.css" },
      ] },
    },
    "network-requests": { details: { items: [
      { resourceType: "Document", url: "https://ilkoku.com/", networkRequestTime: 10, networkEndTime: 450 },
      { resourceType: "Image", url: "https://ilkoku.com/_next/image?url=ilkoku-hero-user-final.webp", networkRequestTime: 459, networkEndTime: 710, transferSize: 35000 },
      { resourceType: "Stylesheet", url: "https://ilkoku.com/_next/static/css/a.css", transferSize: 9000 },
      { resourceType: "Stylesheet", url: "https://ilkoku.com/_next/static/css/b.css", transferSize: 5000 },
    ] } },
  };
  const evidence = diagnoseLcpEvidence(audits);
  assert.equal(evidence.elementSelector, "section#hakkimizda .nx-hero__art img");
  assert.equal(evidence.priorityHinted, true);
  assert.equal(evidence.initiallyDiscoverable, true);
  assert.equal(evidence.eagerlyLoaded, true);
  assert.equal(evidence.blockingCssCount, 2);
  assert.equal(evidence.blockingCssTransferBytes, 14000);
  assert.equal(evidence.blockingCssEstimatedSavingsMs, 150);
  assert.equal(evidence.heroRequestAfterDocumentEndMs, 9);
  assert.equal(evidence.heroObservedNetworkMs, 251);
  const absent = diagnoseLcpEvidence({});
  assert.equal(absent.elementSelector, null);
  assert.equal(absent.blockingCssCount, null);
  assert.equal(absent.heroObservedNetworkMs, null);
});

test("above-fold public CMS guide hero is eager while lower illustrations remain lazy", () => {
  const source = fs.readFileSync("src/components/content/PublicCmsPageBlocks.tsx", "utf8");
  const hero = source.split('case "hero":')[1]?.split('case "text":')[0] ?? "";
  assert.ok(hero.includes('<Image alt={block.imageAlt}'), "Hero image is rendered with next/image");
  assert.ok(
    hero.includes('fill loading="eager" fetchPriority="high"'),
    "Visible CMS hero image must be fetched eagerly at high priority",
  );

  for (const kind of ["image", "split", "gallery"]) {
    const section = source.split(`case "${kind}":`)[1]?.split('case "')[0] ?? "";
    assert.ok(section.includes("<Image"), `${kind} should still render an image`);
    assert.doesNotMatch(section, /loading="eager"|fetchPriority="high"/u, `${kind} must not compete with LCP`);
  }

  const homepage = fs.readFileSync("src/features/homepage/HomepageExperience.tsx", "utf8");
  assert.match(homepage, /fill priority fetchPriority="high"/u, "Home page LCP image behavior remains untouched");
});


test("P1 writing guide navigation never speculatively prefetches the entire education catalogue", () => {
  // Real mobile browser baseline (2026-11-13): Kurgu and Öykü each loaded 55
  // unsolicited Next.js _rsc fetches (~400 KB) before any link was clicked.
  // These shared templates own the repeated category and genre navigation.
  // Preserve all functional hrefs and copy; only stop automatic prefetching.
  const cases = [
    ["src/components/content/WritingGuideShell.tsx", 5],
    ["src/components/content/WritingCategoryLandingPage.tsx", 2],
  ];
  for (const [path, expectedTags] of cases) {
    const component = fs.readFileSync(path, "utf8");
    const openingTags = [...component.matchAll(/<Link\b[^>]*>/gu)].map(([tag]) => tag);
    assert.equal(openingTags.length, expectedTags, path + " navigational link count changed: review coverage");
    for (const tag of openingTags) {
      assert.match(tag, /\bprefetch=\{false\}/u, path + " must disable unsolicited RSC route prefetch");
      assert.match(tag, /\bhref=/u, path + " must preserve working links");
    }
  }
  const sharedHeader = fs.readFileSync("src/components/layout/PublicHeaderNavigation.tsx", "utf8");
  assert.match(sharedHeader, /prefetch=\{false\}/u, "primary navigation keeps safe no-prefetch setting");
});
