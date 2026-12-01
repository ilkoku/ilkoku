import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const experience = readFileSync("src/features/homepage/HomepageExperience.tsx", "utf8");
const footer = readFileSync("src/features/homepage/live-footer.tsx", "utf8");
const renderer = readFileSync("src/components/content/PublicSiteFooter.tsx", "utf8");
const consent = readFileSync("src/components/privacy/SiteConsentBanner.tsx", "utf8");
const homepage = readFileSync("src/app/page.tsx", "utf8");
const workflow = readFileSync(".github/workflows/seo-mobile-lighthouse-baseline.yml", "utf8");

test("Single canonical footer renders crawlable links without homepage prefetch", () => {
  assert.match(footer, /<PublicSiteFooter variant="landing"/u);
  assert.match(renderer, /function FooterLinkItems/u);
  assert.match(renderer, /prefetch=\{landing \? false : undefined\}/u);
  assert.match(renderer, /href=\{item\.href\}/u);
  assert.match(renderer, /publicLegalLinks\.map\(\(item\) => <a href=\{item\.href\}/u);
  for (const token of ["publicFooterPlatformLinks", "publicAudienceLinks", "publicTrustLinks", "publicSupportLinks", "publicLegalLinks", "CloudflareSafeEmailLink", "siteContact.socialLinks"]) {
    assert.ok(renderer.includes(token), "Footer SSR link/data group must be preserved: " + token);
  }
  assert.match(homepage, /<HomepageExperience\s*\/>/u);
});

test("A single mobile Lighthouse retest runs when this precise footer changes", () => {
  assert.match(workflow, /src\/features\/homepage\/live-footer\.tsx/u);
  assert.match(workflow, /src\/components\/privacy\/SiteConsentBanner\.tsx/u);
  assert.match(workflow, /--form-factor=mobile/u);
  assert.match(workflow, /--only-categories=performance/u);
  assert.doesNotMatch(workflow, /schedule:|workflow_run:/u);
});

test("Visible cookie consent policy link does not prefetch the legal route", () => {
  assert.ok(consent.includes('<Link prefetch={false} href={settings.policyPath}>Gizlilik ve çerez bilgileri</Link>'));
  assert.match(consent, /updateConsentMode/u);
  assert.match(consent, /dispatchChoice/u);
});


test("Public homepage renders exactly one real footer in the initial SSR HTML", () => {
  // A Suspense boundary streams the trust links inside <div hidden>, which non-JS readers skip.
  assert.doesNotMatch(experience, /<Suspense[^>]*>\s*<HomepageFooterSection/u, "Footer trust links must not be streamed into a hidden container");
  assert.equal(experience.split("<HomepageFooterSection").length - 1, 1, "One server-driven footer");
  assert.equal(experience.split("<LiveHomepageFooter").length - 1, 1, "Only footer component owner renders a live footer");
  assert.ok(experience.includes("bookIndexPublished={bookIndexPublished}"), "Book Index publication visibility unchanged");
  assert.ok(experience.includes("getBookIndexFooterDiscoveryEnabled().catch(() => false)"), "Homepage footer uses original fail-closed publication gate through shared decision cache");
  assert.ok(experience.includes("slogan={footer?.slogan"), "Homepage CMS footer copy unchanged");
});
