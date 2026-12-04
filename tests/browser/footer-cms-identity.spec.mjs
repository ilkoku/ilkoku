// Read-only footer regression; leaves Book Index menu and public content untouched.
import { expect, test } from "@playwright/test";

const platformHrefs = ["/eserler", "/yazarlar", "/turler", "/hakkimizda", "/nasil-calisir"];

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

    const footer = page.locator("footer.public-trust-footer");
    const platform = footer.locator(".public-trust-footer__column").filter({
      has: page.locator('a[href="/eserler"]'),
    });
    const support = footer.locator(".public-trust-footer__column").filter({
      has: page.locator('a[href="/yardim"]'),
    });

    await expect(platform.locator('a[href="/yazarlar"]')).toHaveCount(1);
    const originalAnchors = new Map();
    for (const href of platformHrefs) {
      const link = platform.locator(`a[href="${href}"]`);
      await expect(link).toHaveCount(1);
      originalAnchors.set(href, await link.elementHandle());
    }
    for (const href of ["/yasal/kullanim-sartlari", "/yasal/gizlilik-politikasi", "/yasal/kvkk"]) {
      const link = footer.locator(`.public-trust-footer__legal a[href="${href}"]`);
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
        (node, path) => node === document.querySelector(`.public-trust-footer__grid a[href="${path}"]`),
        href,
      ), `SSR anchor must survive CMS update: ${href}`).toBe(true);
    }

    for (const [href, label] of Object.entries(scenario.expectedLabels)) {
      await expect(platform.locator(`a[href="${href}"]`)).toHaveText(label);
    }
    expect(await platform.locator(":scope > a").count()).toBe(platformHrefs.length);
    await expect(footer.locator(".public-trust-footer__audience a")).toHaveCount(4);

    // All legal navigation now lives in the same footer bottom bar on every route.
    for (const [key, fallback] of Object.entries({
      terms: { href: "/yasal/kullanim-sartlari", label: "Kullanım Şartları" },
      privacy: { href: "/yasal/gizlilik-politikasi", label: "Gizlilik Politikası" },
      kvkk: { href: "/yasal/kvkk", label: "KVKK" },
    })) {
      const expected = scenario.expectedTrust?.[key] ?? fallback;
      const anchor = footer.locator(`.public-trust-footer__legal a[href="${expected.href}"]`);
      await expect(anchor).toHaveAttribute("href", expected.href);
      await expect(anchor).toHaveText(expected.label);
      const original = originalAnchors.get(fallback.href);
      if (original) {
        expect(await original.evaluate((node, href) => node === document.querySelector(`footer.public-trust-footer a[href="${href}"]`), expected.href),
          `SSR legal anchor must survive CMS update: ${key}`).toBe(true);
      }
    }
    await expect(footer.locator(".public-trust-footer__legal a")).toHaveCount(5);
    await expect(footer.locator('a[href="/hakkimizda"]')).toHaveCount(1);
    await expect(footer.locator('a[href="/iletisim"]')).toHaveCount(1);
  });
}

test("trust footer: contact block is in SSR HTML and hydration keeps link count", async ({ page, request }) => {
  await page.route("**/api/site-content/footer-navigation", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        content: {
          platformTitle: "Platform",
          supportTitle: "Footer hidratasyon kanıtı",
          platform1Href: "/eserler",
          platform1Label: "Eserler",
          platform2Href: "/yazarlar",
          platform2Label: "Yazarlar",
          platform3Href: "/turler",
          platform3Label: "Türler",
        },
      }),
    });
  });

  const ssr = await request.get("/");
  expect(ssr.status()).toBe(200);
  const html = await ssr.text();
  // Count the rendered element only; the RSC flight payload repeats the class name with escaped quotes.
  expect(html.match(/<a class="site-contact-footer__email"/g)?.length ?? 0).toBe(1);

  const response = await page.goto("/", { waitUntil: "domcontentloaded" });
  expect(response?.status()).toBe(200);

  const footer = page.locator("footer.public-trust-footer");
  const links = footer.locator("a");
  const before = await links.count();
  await expect(footer.locator(".site-contact-footer__email")).toHaveCount(1);

  // The homepage footer hydrator fetches this controlled CMS response only
  // when the footer approaches the viewport. Its distinctive label proves
  // that the effect ran; the contact link count must remain stable.
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.locator(".public-trust-footer__column[aria-label='Destek bağlantıları'] h3"))
    .toHaveText("Footer hidratasyon kanıtı");
  await expect(footer.locator(".site-contact-footer__email")).toHaveCount(1);
  await expect(links).toHaveCount(before);
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`four İlkOku'da links actually navigate at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    for (const href of ["/yazarlar-icin", "/okurlar-icin", "/editorler-icin", "/yayinevleri-icin"]) {
      const response = await page.goto("/", { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      const link = page.locator(`footer.public-trust-footer .public-trust-footer__audience a[href="${href}"]`);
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
