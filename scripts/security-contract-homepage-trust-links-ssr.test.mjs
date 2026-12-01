import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const experience = readFileSync("src/features/homepage/HomepageExperience.tsx", "utf8");
const links = readFileSync("src/features/homepage/HomepageTrustLinks.tsx", "utf8");
const navigation = readFileSync("src/lib/public-site-navigation.ts", "utf8");

const requiredHrefs = [
  "/hakkimizda",
  "/iletisim",
  "/yasal/kullanim-sartlari",
  "/yasal/gizlilik-politikasi",
  "/yasal/kvkk",
];

test("homepage trust links are included in the initial server-rendered homepage tree", () => {
  assert.match(experience, /import \{ HomepageTrustLinks \} from "\.\/HomepageTrustLinks";/u);
  assert.match(experience, /<HomepageTrustLinks \/>/u);

  const trustInsertion = experience.indexOf("<HomepageTrustLinks />");
  const footerSuspense = experience.lastIndexOf("<HomepageFooterSection");
  assert.ok(trustInsertion >= 0 && footerSuspense >= 0 && trustInsertion < footerSuspense,
    "trust navigation must be part of the synchronous homepage tree, before the streamed footer");
  assert.match(links, /<nav className="nx-home-trust-links" aria-label="Kurumsal ve yasal bilgiler">/u);
  assert.match(links, /<Link prefetch=\{false\} href=\{link\.href\}>/u);
  assert.doesNotMatch(links, /hidden|display:\s*none|useEffect|document\./u);
});

test("homepage trust navigation reuses canonical support and legal destinations", () => {
  for (const href of requiredHrefs) {
    assert.ok(links.includes(JSON.stringify(href)), "SSR trust component includes " + href);
  }
  assert.match(links, /publicLegalLinks\.map/u);
  assert.match(navigation, /\{ href: "\/iletisim", label: "İletişim" \}/u);
  assert.match(navigation, /\{ href: "\/hakkimizda", label: "Hakkımızda" \}/u);
  assert.match(navigation, /\{ href: "\/yasal\/kullanim-sartlari", label: "Kullanım Şartları" \}/u);
  assert.match(navigation, /\{ href: "\/yasal\/gizlilik-politikasi", label: "Gizlilik Politikası" \}/u);
  assert.match(navigation, /\{ href: "\/yasal\/kvkk", label: "KVKK" \}/u);
});
