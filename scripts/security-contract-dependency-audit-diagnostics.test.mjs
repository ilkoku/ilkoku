import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "audit-high-dependencies.mjs");

// Runs the real gate against a fixture lockfile and a stand-in `npm` that prints a fixture report.
function runGate(vulnerabilities, packages = {}) {
  const root = mkdtempSync(join(tmpdir(), "ilkoku-audit-"));
  try {
    mkdirSync(join(root, "scripts"));
    mkdirSync(join(root, "bin"));
    copyFileSync(SCRIPT, join(root, "scripts", "audit-high-dependencies.mjs"));
    writeFileSync(join(root, "package-lock.json"), JSON.stringify({ packages }));
    writeFileSync(join(root, "report.json"), JSON.stringify({ vulnerabilities }));
    writeFileSync(join(root, "bin", "npm"), '#!/bin/sh\ncat "$AUDIT_REPORT"\n');
    chmodSync(join(root, "bin", "npm"), 0o755);
    return spawnSync(process.execPath, [join(root, "scripts", "audit-high-dependencies.mjs")], {
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: `${join(root, "bin")}${delimiter}${process.env.PATH}`,
        AUDIT_REPORT: join(root, "report.json"),
      },
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const advisory = {
  title: "Example prototype pollution",
  url: "https://github.com/advisories/GHSA-test-test-test",
  range: "<2.0.0",
};

test("a blocked dependency names its advisory, installed nodes and offered fix", () => {
  const run = runGate(
    {
      parent: { severity: "high", via: ["child"], nodes: ["node_modules/parent"], fixAvailable: false },
      child: {
        severity: "high",
        via: [advisory, advisory],
        nodes: ["node_modules/child", "node_modules/parent/node_modules/child"],
        fixAvailable: { name: "child", version: "2.0.0", isSemVerMajor: true },
      },
    },
    {
      "node_modules/parent": { version: "1.0.0" },
      "node_modules/child": { version: "1.2.3", dev: true },
      "node_modules/parent/node_modules/child": { version: "1.0.1" },
    },
  );

  assert.equal(run.status, 1, run.stderr);
  const line = "advisory: Example prototype pollution | https://github.com/advisories/GHSA-test-test-test | affected <2.0.0";
  assert.equal(run.stderr.split(line).length - 1, 2, "once per blocked package, never duplicated within one");
  assert.match(run.stderr, /installed: node_modules\/parent@1\.0\.0 \| dev=false/);
  assert.match(run.stderr, /installed: node_modules\/child@1\.2\.3 \| dev=true/);
  assert.match(run.stderr, /installed: node_modules\/parent\/node_modules\/child@1\.0\.1 \| dev=false/);
  assert.match(run.stderr, /npm fix available: false/);
  assert.match(run.stderr, /npm fix available: \{"name":"child","version":"2\.0\.0","isSemVerMajor":true\}/);
});

test("diagnostics never loosen the high and critical gate", () => {
  // Unknown advisory, dev-only and outside the narrow waiver: still blocked.
  const blocked = runGate(
    { lonely: { severity: "critical", via: [], nodes: ["node_modules/lonely"] } },
    { "node_modules/lonely": { version: "9.9.9", dev: true } },
  );
  assert.equal(blocked.status, 1);
  assert.match(blocked.stderr, /- lonely: critical/);
  assert.match(blocked.stderr, /advisory: unresolved; inspect npm audit --json/);
  assert.match(blocked.stderr, /npm fix available: null/);

  const allowed = runGate({ mild: { severity: "moderate", via: [advisory], nodes: [] } });
  assert.equal(allowed.status, 0, allowed.stderr);
  assert.match(allowed.stdout, /Dependency audit gate passed/);
});

test("circular chains, long node lists and multi-line advisory text stay readable", () => {
  const nodes = Array.from({ length: 23 }, (_, index) => `node_modules/n${index}`);
  const run = runGate({
    a: { severity: "high", via: ["b"], nodes, fixAvailable: true },
    b: { severity: "high", via: ["a", { ...advisory, title: "Broken\n::error::injected" }], nodes: [] },
  });

  assert.equal(run.status, 1);
  assert.match(run.stderr, /advisory: Broken ::error::injected \|/);
  assert.doesNotMatch(run.stderr, /^::error::/m);
  assert.match(run.stderr, /additional lockfile nodes: 3/);
  assert.match(run.stderr, /installed: node_modules\/n19@unknown/);
  assert.doesNotMatch(run.stderr, /node_modules\/n20@/);
  assert.match(run.stderr, /npm fix available: true/);
});
