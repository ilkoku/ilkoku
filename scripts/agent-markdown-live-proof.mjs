// Read-only proof for the Cloudflare homepage Markdown rules (GET and HEAD only).
//   --self-test  simulated edge, no network; also proves the checks catch broken rules
//   --baseline   live site while the three rules are NOT enabled
//   (no flag)    live site after the three rules are enabled
import assert from "node:assert/strict";
import https from "node:https";

const HOST = "ilkoku.com";
const BROWSER = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const ANDROID = "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36";
const RSC_HEADERS = ["rsc", "next-router-state-tree", "next-router-prefetch", "next-router-segment-prefetch"];

// node:https keeps header name casing and can send repeated header lines; fetch cannot.
function live(path, headers, method) {
  return new Promise((resolve, reject) => {
    const request = https.request(
      { host: HOST, path, method, headers: { "User-Agent": "ilkoku-agent-markdown-proof/1.0", ...headers }, timeout: 15000 },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => (body += chunk));
        response.on("end", () => resolve({ status: response.statusCode, headers: response.headers, body }));
      },
    );
    request.on("timeout", () => request.destroy(new Error(`timeout ${path}`)));
    request.on("error", reject);
    request.end();
  });
}

class Rejected extends Error {}

async function proof(transport, { baseline = false, log = () => {} } = {}) {
  const failed = [];
  let total = 0;

  async function get(path, headers = {}, method = "GET") {
    const response = await transport(path, headers, method);
    // Block or rate limit: stop at once, never retry.
    if ([403, 429].includes(response.status)) throw new Rejected(`${response.status} ${path}`);
    const header = (name) => String(response.headers[name] ?? "");
    return {
      status: response.status, body: response.body, header,
      vary: header("vary").toLowerCase().split(",").map((token) => token.trim()),
    };
  }

  async function check(name, run) {
    total += 1;
    try {
      await run();
      log(`PASS ${name}`);
    } catch (error) {
      if (error instanceof Rejected) throw error;
      failed.push(name);
      log(`FAIL ${name} - ${error.message.split("\n")[0]}`);
    }
  }

  function security(r) {
    assert.equal(r.header("x-content-type-options"), "nosniff");
    assert.equal(r.header("x-frame-options"), "SAMEORIGIN");
    assert.match(r.header("content-security-policy"), /frame-ancestors 'self'/);
  }

  function html(r, method = "GET") {
    assert.equal(r.status, 200);
    assert.match(r.header("content-type"), /^text\/html\b/i);
    if (method === "GET") assert.match(r.body, /<html\b/i);
    security(r);
  }

  function rootHtml(r, method) {
    html(r, method);
    assert.ok(r.vary.includes("rsc"), "Next.js Vary token rsc lost");
    if (!baseline) assert.ok(r.vary.includes("accept"), "Vary: Accept missing");
  }

  function markdown(r, method) {
    assert.equal(r.status, 200);
    assert.match(r.header("content-type"), /^text\/markdown\b/i);
    assert.match(r.header("cache-control"), /no-store/i);
    assert.ok(r.vary.includes("accept"), "Vary: Accept missing");
    assert.ok(r.vary.includes("rsc"), "Next.js Vary token rsc lost");
    assert.notEqual(r.header("cf-cache-status"), "HIT", "Markdown served from edge cache");
    security(r);
    if (method === "HEAD") assert.equal(r.body, "");
    else {
      assert.match(r.body, /^# İlkOku/);
      assert.ok(r.body.includes("https://ilkoku.com/iletisim"));
    }
  }

  const root = (name, headers, want = "html", method = "GET") =>
    check(name, async () => {
      const r = await get("/", headers, method);
      if (want === "md" && !baseline) markdown(r, method);
      else rootHtml(r, method);
    });

  // Anonymous visitors, desktop and mobile
  for (const [device, agent] of [["desktop", undefined], ["iphone", IPHONE], ["android", ANDROID]]) {
    const ua = agent ? { "User-Agent": agent } : {};
    await root(`${device} home`, { Accept: BROWSER, ...ua });
    // Sign-in, sign-up and password recovery
    for (const path of ["/giris", "/kayit", "/sifremi-unuttum"]) {
      await check(`${device} ${path}`, async () => html(await get(path, { Accept: BROWSER, ...ua })));
    }
    await check(`${device} protected page redirects to sign-in`, async () => {
      const r = await get("/hesabim", { Accept: BROWSER, ...ua });
      assert.ok([302, 303, 307].includes(r.status), `status ${r.status}`);
      assert.match(r.header("location"), /\/giris\?sonraki=/);
    });
  }
  await root("wildcard accept", { Accept: "*/*" });

  // Signed-in style requests (dummy values; a real session is checked by hand)
  await root("browser with cookie", { Accept: BROWSER, Cookie: "probe=1" });
  for (const name of ["Cookie", "cookie", "COOKIE"]) {
    await root(`markdown with ${name}`, { Accept: "text/markdown", [name]: "probe=1" });
  }
  for (const name of ["Authorization", "authorization"]) {
    await root(`markdown with ${name}`, { Accept: "text/markdown", [name]: "Bearer probe" });
  }
  for (const path of ["/giris", "/kayit", "/hakkimizda"]) {
    await check(`markdown does not change ${path}`, async () => html(await get(path, { Accept: "text/markdown" })));
  }

  // Next.js RSC: never Markdown
  for (const name of [...RSC_HEADERS, "RSC"]) {
    for (const path of ["/", "/?_rsc=probe"]) {
      await check(`markdown with ${name} on ${path}`, async () => {
        const r = await get(path, { Accept: "text/markdown", [name]: "1" });
        assert.doesNotMatch(r.header("content-type"), /markdown/i);
        assert.ok([200, 307].includes(r.status), `status ${r.status}`);
      });
    }
  }
  await check("RSC payload", async () => {
    const r = await get("/?_rsc=probe", { RSC: "1" });
    if (r.status === 307) assert.match(r.header("location"), /_rsc/);
    else assert.match(r.header("content-type"), /^text\/x-component\b/i);
  });

  // Agent requests and quality values
  await root("markdown GET", { Accept: "text/markdown" }, "md");
  await root("markdown HEAD", { Accept: "text/markdown" }, "md", "HEAD");
  await root("markdown mixed with browser media types", { Accept: "text/markdown, text/html;q=0.9,*/*;q=0.8" }, "md");
  await root("markdown after HTML in Accept list", { Accept: "text/html, text/markdown" }, "md");
  await root("case-insensitive Markdown media type", { Accept: "Text/Markdown" }, "md");
  await root("Hostinger-style Markdown request (synthetic UA)", { Accept: "text/markdown", "User-Agent": "Hostinger-AI-Visibility-Checker/1.0" }, "md");
  for (const accept of [
    "text/markdown;q=0", "text/markdown; q=0", "text/markdown;q=0.0", "text/markdown;q=0.000",
    "text/markdown;q=0, text/html", "text/html, text/markdown;q=0",
    "text/markdown;q=0.5, text/html", "text/markdown;q=1",
  ]) await root(`stays HTML: ${accept}`, { Accept: accept });
  await root("two Accept lines stay HTML", { Accept: ["text/markdown", "text/html"] });
  await check("query string stays HTML", async () => rootHtml(await get("/?probe=1", { Accept: "text/markdown" }), "GET"));
  await check("direct alternate", async () => {
    const r = await get("/agent/home.md", { Accept: "text/markdown" });
    assert.match(r.header("content-type"), /^text\/markdown\b/i);
    assert.match(r.header("cache-control"), /no-store/i);
  });

  // Cache mixing, both directions
  for (const order of [["html", "md", "html"], ["md", "html", "md"]]) {
    for (let round = 1; round <= 3; round += 1) {
      for (const method of ["GET", "HEAD"]) {
        for (const [step, want] of order.entries()) {
          await root(`${order.join(">")} ${method} round ${round} step ${step + 1}`,
            { Accept: want === "md" ? "text/markdown" : BROWSER }, want, method);
        }
      }
    }
  }

  // Measurement gateway must stay untouched
  await check("GTM gateway health", async () => {
    const r = await get("/ilkgtm/healthy");
    assert.equal(r.status, 200);
    assert.equal(r.body.trim(), "ok");
  });

  return { failed, total };
}

// In-memory model of the three rules plus the origin. It checks the proof logic and the
// intended behaviour; it cannot show that Cloudflare itself behaves this way.
function simulatedEdge(bug) {
  const cache = new Map();
  const secure = {
    "x-content-type-options": "nosniff", "x-frame-options": "SAMEORIGIN",
    "content-security-policy": "frame-ancestors 'self'",
  };
  const nextVary = "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch";
  const page = (status, type, body, extra = {}) =>
    ({ status, body, headers: { ...secure, "content-type": type, vary: nextVary, ...extra } });

  return async (target, rawHeaders, method) => {
    const headers = Object.fromEntries(Object.entries(rawHeaders).map(([k, v]) => [k.toLowerCase(), v]));
    const url = new URL(target, `https://${HOST}`);
    const accept = [headers.accept ?? []].flat();
    const acceptValue = accept.length === 1 ? String(accept[0]).toLowerCase() : "";
    // Accept a bare Markdown media range anywhere in one Accept line. Parameters
    // attached to text/markdown (including q=0) remain conservative HTML.
    const wantsMarkdown = bug === "qvalue"
      ? acceptValue.includes("text/markdown")
      : acceptValue === "text/markdown"
        || acceptValue.includes("text/markdown,")
        || acceptValue.endsWith("text/markdown");
    const excluded = ["cookie", "authorization", ...RSC_HEADERS]
      .filter((name) => name !== bug)
      .some((name) => name in headers);
    const rewrite = bug !== "disabled" && url.pathname === "/" && url.search === "" && !excluded && wantsMarkdown;
    const path = rewrite ? "/agent/home.md" : url.pathname;
    const key = `${method} ${url.pathname}${url.search}`;
    if (bug === "cache" && url.pathname === "/" && cache.has(key)) return cache.get(key);

    let response;
    if (path === "/agent/home.md") {
      response = page(200, "text/markdown; charset=utf-8", "# İlkOku\nhttps://ilkoku.com/iletisim",
        { vary: `${nextVary}, Accept`, "cache-control": "private, no-store" });
    } else if (path === "/ilkgtm/healthy") response = page(200, "text/plain", "ok");
    else if (path === "/hesabim") response = page(307, "text/html", "", { location: "/giris?sonraki=%2Fhesabim" });
    else if (headers.rsc && url.search) response = page(200, "text/x-component", "0:{}");
    else if (headers.rsc) response = page(307, "text/plain", "", { location: "/?_rsc" });
    else response = page(200, "text/html; charset=utf-8", "<!DOCTYPE html><html></html>");

    // Response header rule: add (never replace) Vary: Accept on the original root path.
    if (url.pathname === "/" && bug !== "disabled") {
      const vary = bug === "vary" ? "Accept" : `${response.headers.vary}, Accept`;
      response = { ...response, headers: { ...response.headers, vary } };
    }
    if (method === "HEAD") response = { ...response, body: "" };
    cache.set(key, response);
    return response;
  };
}

async function selfTest() {
  const good = await proof(simulatedEdge());
  assert.deepEqual(good.failed, [], "correct rules must pass");
  const off = await proof(simulatedEdge("disabled"), { baseline: true });
  assert.deepEqual(off.failed, [], "baseline must pass without rules");
  for (const bug of ["disabled", "cache", "vary", "qvalue", "cookie", "authorization", "rsc"]) {
    const result = await proof(simulatedEdge(bug));
    assert.ok(result.failed.length > 0, `checks missed the broken variant: ${bug}`);
    console.log(`SELF-TEST detected ${bug}: ${result.failed.length} failing checks`);
  }
  console.log(`SELF-TEST PASS: ${good.total} checks`);
}

if (process.argv.includes("--self-test")) await selfTest();
else {
  const baseline = process.argv.includes("--baseline");
  try {
    const { failed, total } = await proof(live, { baseline, log: console.log });
    console.log(`AGENT_MARKDOWN_LIVE_${failed.length ? "FAIL" : "PASS"} mode=${baseline ? "baseline" : "enabled"} checks=${total} failed=${failed.length}`);
    process.exitCode = failed.length ? 1 : 0;
  } catch (error) {
    console.error(`STOP: ${error.message}`);
    process.exitCode = 2;
  }
}
