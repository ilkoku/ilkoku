import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = (path) => readFileSync(join(ROOT, path), "utf8");

function has(text, fragment, label) {
  assert.ok(text.includes(fragment), `${label} must contain ${JSON.stringify(fragment)}`);
}

function lacks(text, fragment, label) {
  assert.equal(text.includes(fragment), false, `${label} must not contain ${JSON.stringify(fragment)}`);
}

test("footer content management is a sectioned workbench rather than a raw form stack", () => {
  const page = source("src/app/icerik/menuler/page.tsx");
  const workbench = source("src/components/content/FooterNavigationWorkbench.tsx");

  has(page, "FooterNavigationWorkbench", "footer workbench host");
  has(workbench, 'type SectionKey = "platform" | "support" | "legal"', "section navigation model");
  has(workbench, "Anlık önizleme", "live content preview");
  has(workbench, "Kaydedilmemiş footer değişiklikleri var", "dirty-state feedback");
  has(workbench, "Taslağı Kaydet ve Doğrula", "draft validation workflow");
  has(workbench, "setSelected(section.key)", "single-section editing");
  lacks(workbench, "analyzeFooterNavigation", "client must not perform authoritative route validation");
});

test("footer authoritative validation and publish remain server-side and fail-closed", () => {
  const page = source("src/app/icerik/menuler/page.tsx");
  const actions = source("src/features/cms/navigation-actions.ts");

  has(page, "await analyzeFooterNavigation(payload)", "server-side diagnostic read");
  has(page, "const canPublish = hasSafeDraft && Boolean(linkAnalysis) && blockers === 0", "server publish readiness");
  has(actions, "analyzeFooterNavigation(payload)", "publish action revalidation");
  has(actions, "diagnostics.blocking.length > 0", "publish blocking gate");
  has(actions, 'requireCmsAdmin("/icerik/menuler")', "admin-only mutation boundary");
});

test("footer workbench keeps all canonical form fields and fixed fallback semantics", () => {
  const workbench = source("src/components/content/FooterNavigationWorkbench.tsx");
  const contract = source("src/lib/cms-footer-navigation.ts");

  for (const field of ["platformTitle", "platform1Label", "platform1Href", "platform2Label", "platform2Href", "platform3Label", "platform3Href", "supportTitle", "supportLabel", "supportHref", "legalTitle", "termsLabel", "termsHref", "privacyLabel", "privacyHref", "kvkkLabel", "kvkkHref", "cookieLabel", "cookieHref", "copyrightLabel", "copyrightHref"]) {
    has(contract, `"${field}"`, `${field} canonical footer field`);
  }
  has(workbench, "Object.entries(value)", "complete canonical form submission");
  has(workbench, "güvenli destek fallback", "support fallback explanation");
  has(workbench, "Boşsa güvenli fallback kullanılır", "link fallback guidance");
});

test("all seven writing category hubs and 85 guides load the compact homepage footer styles from their route layout", () => {
  const footer = source("src/features/homepage/live-footer.tsx");
  const renderer = source("src/components/content/PublicSiteFooter.tsx");
  const writersLayout = source("src/app/yazarlar-icin/layout.tsx");
  const hub = source("src/components/content/WritingCategoryLandingPage.tsx");
  const guide = source("src/components/content/WritingGuideShell.tsx");
  const sharedStyles = source("src/app/nasil-calisir/public-trust-footer.css");
  lacks(writersLayout, "landing-footer-pro.css", "writer routes must not load a separate homepage footer theme");
  lacks(writersLayout, "landing-footer-tight.css", "writer routes must not load a separate homepage footer grid");
  has(renderer, 'className="public-trust-footer__logo"', "all routes use the same brand logo treatment");
  has(footer, 'import "@/app/nasil-calisir/public-trust-footer.css";', "homepage and writing guides load the shared footer stylesheet");
  has(footer, "props.bookIndexPublished !== undefined", "all routes respect an explicit shared Book Index publication state");
  has(footer, "getBookIndexFooterDiscoveryEnabled().catch(() => false)", "writing pages use the same fail-closed Book Index publication gate");
  has(sharedStyles, ".public-trust-footer__grid", "shared footer owns the desktop and responsive grid");
  has(hub, "<LiveHomepageFooter", "category hub uses footer");
  has(guide, "<LiveHomepageFooter", "all 85 guides use footer");
  has(sharedStyles, "@media (max-width: 27rem)", "mobile grid CSS guard");
});

test("homepage footer uses the same complete layout and legal bar as every public route", () => {
  const homepage = source("src/app/page.tsx");
  const liveFooter = source("src/features/homepage/live-footer.tsx");
  const renderer = source("src/components/content/PublicSiteFooter.tsx");
  const hydrator = source("src/components/content/PublicFooterHydrator.tsx");
  const navigation = source("src/lib/public-site-navigation.ts");
  const styles = source("src/app/nasil-calisir/public-trust-footer.css");
  const contract = source("src/lib/cms-footer-navigation.ts");
  const validation = source("src/lib/cms-footer-validation.ts");

  has(homepage, "HomepageExperience", "promoted homepage composition");
  has(homepage, "<HomepageExperience />", "promoted homepage render");
  has(renderer, 'className="public-trust-footer"', "homepage uses the shared footer root");
  has(renderer, 'className="public-trust-footer__logo"', "homepage uses the shared footer logo");
  has(renderer, 'className="public-trust-footer__grid"', "homepage uses the shared footer grid");
  lacks(source("src/features/homepage/HomepageExperience.tsx"), "HomepageTrustNav", "homepage has no duplicate trust-link strip");
  has(liveFooter, 'import "@/app/nasil-calisir/public-trust-footer.css";', "home uses the canonical footer stylesheet");
  has(renderer, "publicFooterPlatformLinks", "homepage footer canonical platform source");
  has(renderer, "publicTrustLinks", "homepage footer canonical trust source");
  has(renderer, "publicSupportLinks", "homepage footer canonical support source");
  has(renderer, "publicLegalLinks", "homepage footer canonical legal source");
  lacks(hydrator, 'footer.querySelector<HTMLElement>(".landing-logo--footer")?.remove();', "footer logo must not be removed by hydration");
  has(hydrator, "publicFooterPlatformLinks", "canonical platform navigation source");
  has(hydrator, "publicTrustLinks", "canonical trust navigation source");
  has(hydrator, "publicSupportLinks", "canonical support navigation source");
  has(hydrator, "publicLegalLinks", "canonical legal navigation source");
  has(hydrator, "ensureTrustColumn", "trust column builder");
  has(hydrator, 'heading.textContent = "Güven & Standartlar"', "trust column heading");
  has(styles, "repeat(5, minmax(6.75rem, 0.72fr))", "six-area desktop footer grid");
  has(styles, "@media (max-width: 27rem)", "single-column narrow mobile footer guard");

  for (const href of [
    "/hakkimizda",
    "/nasil-calisir",
    "/yazarlar-icin",
    "/editorler-icin",
    "/yayinevleri-icin",
    "/editoryal-standartlar",
    "/icerik-ve-yas-politikasi",
    "/topluluk-kurallari",
    "/telif-bildirimi",
    "/yardim",
    "/iletisim",
    "/yasal/kullanim-sartlari",
    "/yasal/gizlilik-politikasi",
    "/yasal/kvkk",
    "/yasal/cerez-politikasi",
    "/yasal/telif-hakki-politikasi",
  ]) {
    has(navigation, `href: "${href}"`, `${href} canonical public navigation manifest link`);
    has(validation, `"${href}"`, `${href} authoritative footer validation route`);
  }

  has(contract, 'platform1Href: "/yazarlar"', "stable writer directory slot");
  has(contract, 'platform2Href: "/turler"', "stable genre directory slot");
  has(contract, 'platform3Href: "/nasil-calisir"', "stable how-it-works slot");
  lacks(contract, 'platform2Href: "#eser-pasaportu"', "obsolete homepage passport anchor default");
  lacks(contract, 'platform3Href: "#neden-ilkoku"', "obsolete homepage why anchor default");
});

test("all eight public trust pages render one homepage-aligned canonical footer", () => {
  const routePages = [
    "src/app/nasil-calisir/page.tsx",
    "src/app/editoryal-standartlar/page.tsx",
    "src/app/icerik-ve-yas-politikasi/page.tsx",
    "src/app/topluluk-kurallari/page.tsx",
    "src/app/telif-bildirimi/page.tsx",
    "src/app/yazarlar-icin/page.tsx",
    "src/app/editorler-icin/page.tsx",
    "src/app/yayinevleri-icin/page.tsx",
  ];
  const footer = source("src/components/content/PublicTrustFooter.tsx");
  const renderer = source("src/components/content/PublicSiteFooter.tsx");
  const identity = source("src/lib/site-identity.ts");
  const navigation = source("src/lib/public-site-navigation.ts");
  const styles = source("src/app/nasil-calisir/public-trust-footer.css");
  const layout = source("src/app/layout.tsx");
  const hydrator = source("src/components/content/PublicFooterHydrator.tsx");

  for (const path of routePages) {
    const page = source(path);
    has(page, "public-trust-footer.css", `${path} footer styles`);
    has(page, 'import { PublicTrustFooter } from "@/components/content/PublicTrustFooter";', `${path} canonical footer import`);
    has(page, "<PublicTrustFooter />", `${path} canonical footer render`);
  }

  has(renderer, "publicFooterPlatformLinks", "trust footer canonical platform source");
  has(renderer, "publicTrustLinks", "trust footer canonical trust source");
  has(renderer, "publicSupportLinks", "trust footer canonical support source");
  has(renderer, "publicLegalLinks", "trust footer canonical legal source");

  for (const href of [
    "/hakkimizda",
    "/nasil-calisir",
    "/yazarlar-icin",
    "/editorler-icin",
    "/yayinevleri-icin",
    "/editoryal-standartlar",
    "/icerik-ve-yas-politikasi",
    "/topluluk-kurallari",
    "/telif-bildirimi",
    "/yardim",
    "/iletisim",
    "/yasal/kullanim-sartlari",
    "/yasal/gizlilik-politikasi",
    "/yasal/kvkk",
    "/yasal/cerez-politikasi",
    "/yasal/telif-hakki-politikasi",
  ]) {
    has(navigation, `href: "${href}"`, `${href} canonical public navigation manifest link`);
  }

  has(footer, "getPublicSiteIdentity()", "trust footer centralized site identity source");
  has(footer, '<PublicSiteFooter variant="trust"', "trust pages use single renderer");
  has(source("src/features/homepage/live-footer.tsx"), "PublicSiteFooter", "homepage uses single renderer");
  has(renderer, "identity.footerTaglineLead", "trust footer managed slogan lead");
  has(renderer, "identity.footerTaglineEmphasis", "trust footer managed slogan emphasis");
  has(identity, 'footerTaglineLead: "İlk cümle, ilk okurun,"', "default footer slogan lead");
  has(identity, 'footerTaglineEmphasis: "ilk adımın."', "default footer slogan emphasis");
  has(renderer, "Güven & Standartlar", "trust column heading");
  has(renderer, "Hesap", "account column heading");
  has(renderer, "Destek", "support column heading");
  has(renderer, "public-trust-footer__legal", "legal bar markup");
  lacks(footer, "getCurrentProfile", "public footer must not read session server-side");
  lacks(footer, "getRoleNavigation", "public footer must not resolve workspace server-side");
  lacks(footer, 'href="/rehber"', "redirect-only guide route must stay out of canonical trust footer");

  lacks(styles, ".how-page > .how-footer", "dead footer removed rather than CSS-hidden");
  has(styles, ".public-trust-footer", "canonical trust footer scope");
  has(styles, "linear-gradient(112deg, #17152f 0%, #1d1a3c 55%, #322367 100%)", "homepage-aligned trust footer dark brand gradient");
  has(styles, "grid-template-columns: minmax(13rem, 1.08fr) repeat(5, minmax(6.75rem, 0.72fr))", "homepage-aligned six-area desktop footer grid");
  has(styles, ".public-trust-footer__bottom", "copyright and legal bottom bar");
  has(styles, ".public-trust-footer__legal", "legal navigation styling");
  has(styles, "@media (max-width: 27rem)", "trust footer narrow mobile guard");
  lacks(styles, ".landing-footer", "trust footer must not override homepage footer classes");
  lacks(layout, "PublicTrustFooter", "root layout must not mount trust footer");
  has(hydrator, "findPublicTrustSupportColumn", "trust footer contact enrichment boundary");
  has(hydrator, "ensureFooterContactBlock(trustSupport)", "trust footer contact enrichment");
  has(hydrator, 'if (pathname !== "/") return;', "homepage-only navigation hydration guard");
  assert.ok(
    hydrator.indexOf('if (pathname !== "/") return;') < hydrator.indexOf('document.querySelector<HTMLElement>(".public-trust-footer")'),
    "homepage CMS footer mutation must remain behind the root-path guard",
  );
});

test("remaining public trust pages keep a consistent closing and structured-data baseline", () => {
  const experiences = [
    "src/components/content/EditorialStandardsExperience.tsx",
    "src/components/content/ContentAgePolicyExperience.tsx",
    "src/components/content/CommunityRulesExperience.tsx",
    "src/components/content/CopyrightNoticeExperience.tsx",
    "src/components/content/ForEditorsExperience.tsx",
  ];

  for (const path of experiences) {
    const experience = source(path);
    has(experience, "how-related", `${path} related-navigation closing`);
  }

  const contentAgePage = source("src/app/icerik-ve-yas-politikasi/page.tsx");
  has(contentAgePage, '"@type": "BreadcrumbList"', "content-age breadcrumb schema");
  has(contentAgePage, 'name: "Ana Sayfa"', "content-age breadcrumb homepage item");
  has(contentAgePage, "item: absoluteUrl", "content-age breadcrumb canonical item");
});


test("public pages have exactly one footer renderer and one visual theme", () => {
  const canonical = source("src/components/content/PublicSiteFooter.tsx");
  const landingAdapter = source("src/features/homepage/live-footer.tsx");
  const trustAdapter = source("src/components/content/PublicTrustFooter.tsx");

  assert.equal((canonical.match(/<footer\b/g) || []).length, 1, "only one actual footer JSX implementation");
  assert.doesNotMatch(landingAdapter, /<footer\b/);
  assert.doesNotMatch(trustAdapter, /<footer\b/);
  has(landingAdapter, '<PublicSiteFooter variant="landing"', "homepage data adapter uses canonical renderer");
  has(trustAdapter, '<PublicSiteFooter variant="trust"', "public-page data adapter uses canonical renderer");
  has(canonical, 'className="public-trust-footer"', "both adapters render the identical footer root");
  has(canonical, 'className="public-trust-footer__grid"', "both adapters render the identical footer grid");
  assert.equal((canonical.match(/publicLegalLinks\.map/g) || []).length, 1, "native legal links have one owner");
  has(canonical, '<a href={item.href} key={item.href}>', "native legal click targets stay available");
  has(canonical, "siteContact.socialLinks.map", "shared renderer preserves public social links");
});

test("İlkOku'da shows only four role entrypoints, while Platform stays canonical after CMS hydration", () => {
  const footer = source("src/components/content/PublicSiteFooter.tsx");
  const nav = source("src/lib/public-site-navigation.ts");
  const hydrator = source("src/components/content/PublicFooterHydrator.tsx");
  const trustCss = source("src/app/nasil-calisir/public-trust-footer.css");

  has(footer, 'title="İlkOku\'da"', "the approved heading is exact");
  has(footer, 'links={publicAudienceLinks}', "the four links have one dedicated column");
  has(footer, 'links={platformLinks}', "Platform keeps its own separate column");
  has(footer, "publicFooterPlatformLinks", "role links are excluded from the Platform column");
  for (const href of ["/yazarlar-icin", "/okurlar-icin", "/editorler-icin", "/yayinevleri-icin"]) {
    has(nav, '"' + href + '"', href + " stays in the full canonical public site inventory");
  }
  has(nav, "publicAudienceLinks = publicPlatformLinks.filter", "audience links use canonical routes");
  has(nav, "publicFooterPlatformLinks = publicPlatformLinks.filter", "non-role platform links stay separate");
  has(hydrator, "footerPlatformSlots.find((item) => item.href === fallback.href)", "CMS hydration updates stable link identities, not array positions");
  has(trustCss, "repeat(5, minmax(6.75rem, 0.72fr))", "all public routes share the same six-column desktop footer");
});


test("footer CMS preserves stable links and never removes SSR anchors or social media targets", () => {
  const contract = source("src/lib/cms-footer-navigation.ts");
  const validator = source("src/lib/cms-footer-validation.ts");
  const hydrate = source("src/components/content/PublicFooterHydrator.tsx");
  const navigation = source("src/lib/public-site-navigation.ts");

  for (const [id, href] of [["platform1", "/yazarlar"], ["platform2", "/turler"], ["platform3", "/nasil-calisir"]]) {
    has(contract, `{ key: "${id}", href: "${href}"`, `${id} fixed route identity`);
    has(contract, `${id}Href: "${href}"`, `${id} CMS default`);
    has(navigation, `href: "${href}"`, `${id} canonical public link`);
  }
  has(contract, "resolveCmsPlatformLabel(", "CMS labels are matched by route identity");
  has(validator, "fixedSlot && safeHref !== fixedSlot.href", "invalid CMS targets block publication");
  has(hydrate, "footerPlatformSlots.find((item) => item.href === fallback.href)", "CMS never overwrites unrelated link by array index");
  has(hydrate, 'candidate.getAttribute("href") === link.href', "SSR anchor stable keyed reconciliation");
  has(hydrate, "reconcileColumnLinks(", "column links are reconciled in place");
  has(hydrate, "if (block.querySelector(\".site-contact-footer__email\")) return;", "existing SSR social/contact link block is retained");
  lacks(hydrate, "replaceColumnLinks(", "no destructive navigation replacement");
  lacks(hydrate, "block.replaceChildren(", "no destructive contact block replacement");
  lacks(hydrate, "copyright.replaceChildren(", "no destructive copyright replacement");
  lacks(hydrate, "anchor.remove()", "no existing SSR navigation anchor deleted");
  has(hydrate, "if (!payload?.content || typeof payload.content !== \"object\") return;", "absent CMS data cannot force a duplicate update");
});

test("trust pages contain no hidden second footer or duplicate legacy header", () => {
  const components = [
    "HowItWorksExperience",
    "ForWritersExperience",
    "ForEditorsExperience",
    "ForPublishersExperience",
    "CommunityRulesExperience",
    "ContentAgePolicyExperience",
    "EditorialStandardsExperience",
    "CopyrightNoticeExperience",
  ];
  for (const name of components) {
    const content = source(`src/components/content/${name}.tsx`);
    lacks(content, '<footer className="how-footer">', `${name} dead footer removed`);
    lacks(content, '<header className="how-header">', `${name} dead header removed`);
  }
  const legal = source("src/app/yasal/[slug]/page.tsx");
  lacks(legal, '<header className="legal-header">', "shared legal route has no duplicate header");
  has(source("src/app/uyelik-sozlesmesi/page.tsx"), 'className="legal-header"', "standalone registration agreement header remains available");
  lacks(source("src/app/nasil-calisir/public-trust-footer.css"), ".how-page > .how-footer", "no CSS-based hidden footer duplicate");
  lacks(source("src/components/layout/public-site-header.css"), ".public-site-frame .how-header", "no CSS-based hidden trust header duplicate");
});
