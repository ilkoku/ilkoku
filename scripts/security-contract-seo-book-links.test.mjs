import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = (path) => readFileSync(path, "utf8");

async function loadTs(path) {
  const { outputText } = ts.transpileModule(source(path), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript,${encodeURIComponent(outputText)}`);
}

test("real books never recommend demo or test works", async () => {
  const { relatedPublicWorks } = await loadTs("src/lib/public-content-safety.ts");
  const rows = ["demo-a", "gercek-1", "test2-7b0fbe47", "gercek-2", "gercek-3", "gercek-4"]
    .map((slug) => ({ slug }));

  assert.deepEqual(
    relatedPublicWorks("gercek-0", rows).map((row) => row.slug),
    ["gercek-1", "gercek-2", "gercek-3"],
  );
  // A demo page may keep showing its demo neighbours.
  assert.equal(relatedPublicWorks("demo-b", rows)[0].slug, "demo-a");
  assert.deepEqual(relatedPublicWorks("gercek-0", [{ slug: "demo-a" }]), []);
});

test("both related-work queries apply the demo filter", () => {
  for (const path of ["src/features/works/queries.ts", "src/features/works/member-public-queries.ts"]) {
    assert.match(source(path), /relatedPublicWorks\(/, path);
  }
});

test("book title carries the genre", () => {
  assert.match(
    source("src/app/kitap/[slug]/page.tsx"),
    /\[`\$\{work\.title\} — \$\{work\.authorName\}`, work\.genre, "İlkOku"\]\.filter\(Boolean\)\.join\(" \| "\)/,
  );
});

test("catalog and homepage link to the clean book address", () => {
  assert.match(source("src/app/eserler/page.tsx"), /href=\{`\/kitap\/\$\{work\.slug\}`\}/);
  const home = source("src/features/homepage/HomepageExperience.tsx");
  assert.match(home, /getPublicWorkLibrary\(\{ sort: "newest" \}, 1, false\)/);
  assert.match(home, /href=\{`\/kitap\/\$\{work\.slug\}`\}/);
  assert.match(home, /<HomepageWorksSection \/>/);
});

test("YouTube is a social link with its own icon in both footers", () => {
  assert.match(source("src/lib/site-contact.ts"), /https:\/\/www\.youtube\.com\/@ilkokucom/);
  for (const path of ["src/components/content/PublicSiteFooter.tsx", "src/components/content/PublicFooterHydrator.tsx"]) {
    assert.match(source(path), /id === "youtube"/, path);
  }
});
