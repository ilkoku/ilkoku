import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = (relativePath) => readFileSync(join(ROOT, relativePath), "utf8");
const contains = (text, fragment, label) =>
  assert.ok(text.includes(fragment), `${label} must contain ${JSON.stringify(fragment)}`);

test("SEO indexability smoke runs weekly without weakening manual confirmation", () => {
  const workflow = source(".github/workflows/seo-indexability-smoke.yml");

  contains(workflow, 'cron: "15 6 * * 2"', "weekly Tuesday SEO smoke");
  contains(
    workflow,
    "if: github.event_name == 'workflow_dispatch'",
    "manual confirmation only applies to manual runs",
  );
  contains(
    workflow,
    'test "$CONFIRMATION" = "RUN-SEO-DIAGNOSTIC"',
    "manual confirmation remains explicit",
  );
  contains(
    workflow,
    "REQUEST_DELAY_SECONDS=5",
    "low-impact request pacing remains enabled",
  );
  contains(
    workflow,
    'if [[ "$code" == "403" || "$code" == "429" ]]',
    "crawler circuit breaker remains enabled",
  );
  contains(
    workflow,
    "check_noindex_page",
    "soft-launch crawlable noindex verification helper",
  );
  contains(
    workflow,
    "PASS: soft-launch index targets and crawlable noindex routes verified.",
    "scheduled smoke verifies the temporary search policy",
  );
  contains(
    workflow,
    "grep -Fq '<loc>https://ilkoku.com/en-cok-satanlar/dunya</loc>' \"$sitemap\"",
    "public global bestseller page is included in sitemap",
  );
});


test("robots.txt declares search permission and no AI-training permission", () => {
  const robots = source("src/app/robots.txt/route.ts");
  contains(robots, '"User-agent: *"', "one default user-agent policy");
  contains(robots, '"Allow: /"', "sitewide crawler permission");
  contains(robots, '"Content-Signal: search=yes, ai-train=no"', "explicit search and AI-training usage policy");
  assert.equal(/^Disallow:/imu.test(robots), false, "no origin robots.txt deny rules");
  contains(robots, '"Sitemap: https://ilkoku.com/sitemap.xml"', "sitemap untouched");
  const smoke = source(".github/workflows/seo-indexability-smoke.yml");
  contains(smoke, "grep -Eiq '^[[:space:]]*Content-Signal:[[:space:]]*search=yes,[[:space:]]*ai-train=no[[:space:]]*$' \\"$robots\\"", "live smoke requires the explicit Content-Signal");
  contains(smoke, "grep -Eqi '^[[:space:]]*Disallow[[:space:]]*:' \\"$robots\\"", "live smoke rejects crawler blocks");
  assert.equal(smoke.includes("Disallow: /(admin|icerik|api"), false, "legacy path-only restriction matcher must not come back");
});


test("robots smoke rejects crawler blocks without misclassifying Content-Signal", () => {
  const pattern = "^[[:space:]]*Disallow[[:space:]]*:";
  const contentSignal = "^[[:space:]]*Content-Signal:[[:space:]]*search=yes,[[:space:]]*ai-train=no[[:space:]]*$";
  const examples = [
    { lines: ["User-agent: *", "Allow: /", "Disallow: /"], blocked: true },
    { lines: ["User-agent: GPTBot", "Disallow: /"], blocked: true },
    { lines: ["Content-Signal: search=yes, ai-train=no", "User-agent: *", "Allow: /"], blocked: false },
    { lines: ["User-agent: *", "Allow: /", "Sitemap: https://ilkoku.com/sitemap.xml"], blocked: false },
  ];
  for (const { lines, blocked } of examples) {
    const result = spawnSync("grep", ["-Eqi", pattern], { input: lines.join("\\n") + "\\n", encoding: "utf8" });
    assert.equal(result.error, undefined, "grep must be available to validate the live smoke pattern");
    assert.equal(result.status, blocked ? 0 : 1, "unexpected crawler block match: " + JSON.stringify(lines));
  }
  const signal = spawnSync("grep", ["-Eqi", contentSignal], {
    input: "Content-Signal: search=yes, ai-train=no\\n",
    encoding: "utf8",
  });
  assert.equal(signal.status, 0, "the declared Content-Signal must be recognized separately from crawler blocks");
});
