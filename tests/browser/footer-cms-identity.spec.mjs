// Read-only footer regression; leaves Book Index menu and public content untouched.
import { expect, test } from "@playwright/test";

// "/hakkimizda" moved to the homepage trust nav, outside the streamed footer.
const platformHrefs = ["/eserler", "/yazarlar", "/turler", "/nasil-calisir"];
const trustHrefs = ["/hakkimizda", "mailto:destek@ilkoku.com", "/yasal/kullanim-sartlari", "/yasal/gizlilik-politikasi", "/yasal/kvkk"];

for (const scenario of [
  {
    name: "legacy CMS defaults cannot remove or duplicate Platform links",
    content: {
      platformTitle: "Platform CMS kanıtı",
      supportTitle: "Destek CMS kanıtı",
      platform1Href: "/nasil-calisir",
      platform1Label: "Nasıl Çalışır?",
      platform2Href: "/yazarlar-icin",
      platform2Label: "Yazarlar İçin",
      platform3Href: "/editorler-icin",
      platform3Label: "Editörler İçin",
    },
    expectedLabels: {
      "/yazarlar": "Yazarlar",
      "/turler": "Türler",
      "/nasil-calisir": "Nasıl Çalışır?",
    },
  },
  {
    name: "valid CMS label edits preserve link identity and DOM nodes",
    content: {
      platformTitle: "Platform CMS kanıtı",
      supportTitle: "Destek CMS kanıtı",
      platform1Href: "/yazarlar",
      platform1Label: "Yazar Rehberi",
      platform2Href: "/turler",
      platform2Label: "Tür Seçimi",
      platform3Href: "/nasil-calisir",
      platform3Label: "Nasıl Çalışır?",
      termsLabel: "Özel Kullanım",
      termsHref: "/ozel-kullanim",
      privacyLabel: "Özel Gizlilik",
      privacyHref: "/ozel-gizlilik",
      kvkkLabel: "Özel KVKK",
      kvkkHref: "/ozel-kvkk",
    },
    expectedLabels: {
      "/yazarlar": "Yazar Rehberi",
      "/turler": "Tür Seçimi",
      "/nasil-calisir": "Nasıl Çalışır?",
    },
    expectedTrust: {
      terms: { href: "/ozel-kullanim", label: "Özel Kullanım" },
      privacy: { href: "/ozel-gizlilik", label: "Özel Gizlilik" },
      kvkk: { href: "/ozel-kvkk", label: "Özel KVKK" },
    },
  },
]) {
  test(`homepage footer CMS reconciliation: ${scenario.name}`, async ({ page }) => {
    let cmsCalls = 0;
    await page.route("**/api/site-content/footer-navigation", async (route) => {
      cmsCalls += 1;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ content: scenario.content }),
      });
    });

    const response = await page.goto("/", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    const footer = page.locator("footer.landing-footer");
    const trustNav = page.locator("main nav.nx-trust-links");
    const trustAnchors = new Map();
    for (const key of ["terms", "privacy", "kvkk"]) {
      const anchor = trustNav.locator(`a[data-footer-cms-key="${key}"]`);
      await expect(anchor).toHaveCount(1);
      trustAnchors.set(key, await anchor.elementHandle());
    }
    const platform = footer.locator(".landing-footer__grid > div").filter({
      has: page.locator('a[href="/eserler"]'),
    });
    const support = footer.locator(".landing-footer__grid > div").filter({
      has: page.locator('a[href="/yardim"]'),
    });

    await expect(platform.locator('a[href="/yazarlar"]')).toHaveCount(1);
    const originalAnchors = new Map();
    for (const href of platformHrefs) {
      const link = platform.locator(`a[href="${href}"]`);
      await expect(link).toHaveCount(1);
      originalAnchors.set(href, await link.elementHandle());
    }

    // The hydrator deliberately waits for the footer to approach the viewport.
    await footer.scrollIntoViewIfNeeded();
    await expect(support.locator("h3")).toHaveText("Destek CMS kanıtı");
    expect(cmsCalls).toBe(1);

    for (const href of platformHrefs) {
      const link = platform.locator(`a[href="${href}"]`);
      await expect(link).toHaveCount(1);
      const original = originalAnchors.get(href);
      expect(original).toBeTruthy();
      expect(await original.evaluate(
        (node, path) => node === document.querySelector(`.landing-footer__grid a[href="${path}"]`),
        href,
      ), `SSR anchor must survive CMS update: ${href}`).toBe(true);
    }

    for (const [href, label] of Object.entries(scenario.expectedLabels)) {
      await expect(platform.locator(`a[href="${href}"]`)).toHaveText(label);
    }
    expect(await platform.locator(":scope > a").count()).toBe(platformHrefs.length);
    await expect(footer.locator(".landing-footer__audience a")).toHaveCount(4);

    // SSR fallback links remain in place; published CMS overrides update the same anchors.
    await expect(trustNav.locator("a")).toHaveCount(trustHrefs.length);
    for (const href of ["/hakkimizda", "mailto:destek@ilkoku.com"]) {
      await expect(trustNav.locator(`a[href="${href}"]`)).toBeVisible();
      await expect(footer.locator(`a[href="${href}"]`)).toHaveCount(0);
    }
    await expect(trustNav.locator('a[href="mailto:destek@ilkoku.com"]')).toHaveText("İletişim");
    for (const [key, fallback] of Object.entries({
      terms: { href: "/yasal/kullanim-sartlari", label: "Kullanım Şartları" },
      privacy: { href: "/yasal/gizlilik-politikasi", label: "Gizlilik Politikası" },
      kvkk: { href: "/yasal/kvkk", label: "KVKK" },
    })) {
      const expected = scenario.expectedTrust?.[key] ?? fallback;
      const anchor = trustNav.locator(`a[data-footer-cms-key="${key}"]`);
      await expect(anchor).toHaveAttribute("href", expected.href);
      await expect(anchor).toHaveText(expected.label);
      const original = trustAnchors.get(key);
      expect(await original.evaluate((node, value) => node === document.querySelector(`a[data-footer-cms-key="${value}"]`), key),
        `SSR trust anchor must survive CMS update: ${key}`).toBe(true);
      await expect(footer.locator(`a[href="${expected.href}"]`)).toHaveCount(0);
    }
    await expect(footer.locator(".landing-footer__legal a")).toHaveCount(2);
  });
}

test("trust footer: contact block is in SSR HTML and hydration keeps link count", async ({ page, request }) => {
  const ssr = await request.get("/yazarlar-icin");
  expect(ssr.status()).toBe(200);
  const html = await ssr.text();
  // Count the rendered element only; the RSC flight payload repeats the class name with escaped quotes.
  expect(html.match(/<a class="site-contact-footer__email"/g)?.length ?? 0).toBe(1);

  const response = await page.goto("/yazarlar-icin", { waitUntil: "domcontentloaded" });
  expect(response?.status()).toBe(200);

  const footer = page.locator("footer.public-trust-footer");
  const links = footer.locator("a");
  const before = await links.count();
  await expect(footer.locator(".site-contact-footer__email")).toHaveCount(1);

  // The hydrator waits for the footer to approach the viewport.
  await footer.scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  await expect(footer.locator(".site-contact-footer__email")).toHaveCount(1);
  expect(await links.count()).toBe(before);
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`four İlkOku'da links actually navigate at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    for (const href of ["/yazarlar-icin", "/okurlar-icin", "/editorler-icin", "/yayinevleri-icin"]) {
      const response = await page.goto("/", { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      const link = page.locator(`footer.landing-footer .landing-footer__audience a[href="${href}"]`);
      await expect(link).toHaveCount(1);
      await link.scrollIntoViewIfNeeded();
      await link.click();
      await expect.poll(() => new URL(page.url()).pathname).toBe(href);
      await expect(page.locator("h1").first()).toBeVisible();
    }
  });
}

// Contact block must be in the server-rendered HTML (no JS). Count only the <a> tag:
// the class name also appears in Next RSC payload text, so a plain text count would be 2.
for (const path of ["/yazarlar-icin", "/okurlar-icin", "/editorler-icin"]) {
  test(`SSR HTML has exactly one .site-contact-footer__email link: ${path}`, async ({ request }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    const anchors = html.match(/<a\b[^>]*\bclass="[^"]*\bsite-contact-footer__email\b[^"]*"[^>]*>/g) ?? [];
    expect(anchors).toHaveLength(1);
  });
}
