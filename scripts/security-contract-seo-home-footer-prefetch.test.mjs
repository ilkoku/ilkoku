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
  assert.match(footer, /<PublicSiteFooter[\s\S]*?variant="landing"/u);
  assert.match(renderer, /function FooterLinkItems/u);
  assert.match(renderer, /prefetch=\{false\}/u);
  assert.match(renderer, /href=\{item\.href\}/u);
  assert.match(renderer, /publicLegalLinks\.map\(\(item\) => [^<]*<a href=\{item\.href\}/u);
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


test("Public homepage streams exactly one real footer without duplicated fallback markup", () => {
  assert.match(experience, /<Suspense fallback=\{null\}>\s*<HomepageFooterSection/u, "Suspense boundary should keep stream nonblocking");
  assert.equal(experience.split("<HomepageFooterSection").length - 1, 1, "One server-driven footer");
  assert.equal(experience.split("<LiveHomepageFooter").length - 1, 1, "Only footer component owner renders a live footer");
  assert.ok(experience.includes("bookIndexPublished={bookIndexPublished}"), "Book Index publication visibility unchanged");
  assert.ok(experience.includes("getBookIndexFooterDiscoveryEnabled().catch(() => false)"), "Homepage footer uses original fail-closed publication gate through shared decision cache");
  assert.ok(experience.includes("slogan={footer?.slogan"), "Homepage CMS footer copy unchanged");
});

test("Homepage about, contact and terms links render in initial server markup and shared footer", () => {
  const navigation = readFileSync("src/lib/public-site-navigation.ts", "utf8");
  const hydrator = readFileSync("src/components/content/PublicFooterHydrator.tsx", "utf8");
  assert.match(experience, /<nav className="nx-trust-links" aria-label="Kurumsal ve yasal bağlantılar">[\s\S]*?<\/nav>/u);
  const nextConfig = readFileSync("next.config.ts", "utf8");
  for (const [href, label, destination] of [
    ["/about", "Hakkımızda", "/hakkimizda"],
    ["/contact", "İletişim", "/iletisim"],
    ["/terms", "Kullanım Şartları", "/yasal/kullanim-sartlari"],
  ]) {
    assert.ok(experience.includes("href=\"" + href + "\">" + label + "</Link>"), href + " must be a real homepage anchor");
    assert.ok(nextConfig.includes('source: "' + href + '"') && nextConfig.includes('destination: "' + destination + '"'), href + " must resolve to its Turkish canonical page");
  }
  assert.match(renderer, /className="public-trust-footer"/u, "homepage uses the shared footer root");
  assert.match(renderer, /className="public-trust-footer__legal"/u, "legal links are inside shared footer bottom bar");
  assert.match(renderer, /publicLegalLinks\.map/u, "all canonical legal links are rendered");
  assert.match(hydrator, /const entries = publicLegalLinks\.map/u, "CMS hydration updates the legal links within the footer");
  assert.doesNotMatch(navigation, /homepageTrustLinks|homepageTrustHrefs|isHomepageTrustLink/u, "homepage-only navigation branch is removed");
});
