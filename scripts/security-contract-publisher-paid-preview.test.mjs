import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function source(relativePath) {
  return readFileSync(join(ROOT, relativePath), "utf8");
}

test("publisher reads only preview chapters of a paid work until an accepted offer has a live contract", () => {
  const access = source("src/features/publisher-contracts/work-read-access.ts");

  assert.match(access, /"view_authorized_content"/u, "content permission is required");
  assert.match(access, /archivedAt: null/u);
  assert.match(access, /status: "accepted"/u, "only accepted offers/submissions unlock");
  assert.match(
    access,
    /contract: \{\s*is: \{\s*status: \{ in: \["draft", "sent", "accepted"\] \}/u,
    "a non-rejected contract record must exist",
  );
  assert.doesNotMatch(access, /"rejected"/u, "rejected contracts never unlock");
  assert.match(access, /return submission \? "contract" : "preview_only";/u);
  assert.doesNotMatch(access, /workEntitlement/u, "publisher access must not create purchase rights");
});

test("work query unlocks locked chapters for publishers only in contract mode", () => {
  const query = source("src/features/works/member-public-queries.ts");

  assert.match(query, /getPublisherWorkReadMode\(\{ userId, workId: work\.id \}\)/u);
  assert.match(
    query,
    /entitlement\?\.status === "active" \|\| publisherReadMode === "contract"/u,
  );
  assert.match(query, /publisherReadMode,\n/u, "mode is exposed to the UI");
});

test("locked chapter URL sends a preview-only publisher back to the book page", () => {
  const page = source("src/app/oku/[slug]/[chapterSlug]/page.tsx");
  const guard = page.indexOf('workCommerce?.publisherReadMode === "preview_only"');
  const redirectToBook = page.indexOf("redirect(`/kitap/", guard);

  assert.ok(guard > 0, "preview-only publisher guard exists");
  assert.ok(redirectToBook > guard, "guard redirects to the book page");
  assert.ok(
    guard < page.indexOf("recordReadingAccessSafely({"),
    "guard runs before the reading is recorded",
  );
});

test("book page tells publishers locked chapters open with the contract, not by purchase", () => {
  const showcase = source("src/features/showcase/components/BookShowcase.tsx");

  assert.match(showcase, /Kilitli · Sözleşme başlayınca açılır/u);
  assert.match(showcase, /publisherPreviewOnly\s*\?\s*null\s*:\s*purchaseHref/u);
});
