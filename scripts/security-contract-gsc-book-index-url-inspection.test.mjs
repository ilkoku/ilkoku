import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const workflow = fs.readFileSync(
  ".github/workflows/gsc-book-index-url-inspection.yml",
  "utf8",
);

test("Book Index GSC inspection checks only the overview and Turkey URLs", () => {
  assert.match(workflow, /workflow_dispatch:/u);
  assert.match(workflow, /RUN-GSC-BOOK-INDEX/u);
  assert.match(workflow, /branches:\s*\n\s+- main/u);
  assert.match(workflow, /permissions:\s*\n\s+contents: read/u);
  assert.match(workflow, /GSC_PRODUCTION_OAUTH_CLIENT_ID/u);
  assert.match(workflow, /GSC_PRODUCTION_OAUTH_CLIENT_SECRET/u);
  assert.match(workflow, /GSC_PRODUCTION_OAUTH_REFRESH_TOKEN/u);
  assert.match(workflow, /GSC_SITE_URL: "sc-domain:ilkoku\.com"/u);
  assert.match(workflow, /GSC_INSPECTION_URLS: \|\s*\n\s+https:\/\/ilkoku\.com\/en-cok-satanlar\s*\n\s+https:\/\/ilkoku\.com\/en-cok-satanlar\/turkiye/u);
  assert.match(workflow, /run: node scripts\/gsc-url-inspection\.mjs/u);
  assert.doesNotMatch(workflow, /GSC_OAUTH_WRITE_REFRESH_TOKEN|SUBMIT-GSC-SITEMAP|indexing\.googleapis\.com|requestIndexing|method: "PUT"/u);
});
