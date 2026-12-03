# Homepage Markdown negotiation: Cloudflare Free

Status: **active at the edge.** The three rules below were enabled on 29 November 2026, 23:08-23:09 UTC. Do not mark requirement 6 complete until a new Hostinger agent readiness scan passes and the open verification items are closed.

The application keeps returning HTML for every `Accept` value on `/`, so the existing browser contract in `tests/browser/mobile-smoke.spec.mjs` stays unchanged. Negotiation happens only at the Cloudflare edge. Do not add a second negotiation mechanism in the application. No Worker, paid plan or auth proxy change is involved. `/agent/home.md` is a curated summary, not a full conversion of the homepage.

## Zone state (read through the Cloudflare API on 30 November 2026, 23:16 UTC)

- Free plan. The feature uses 2 Transform Rules and 1 Cache Rule. No expression uses `matches`.
- Other rules, not part of this feature: redirect `ilkoku-www-to-apex`, WAF `Block CMS Probe Paths`, configuration `ilkoku-email-protection-404-fix`, cache `dunya-60sn-deneme`, Worker route `ilkoku.com/ilkgtm/*`. No Page Rules.

The dashboard is the only place these rules are applied; this document is their record. Keep the live rules unchanged unless a change is reviewed here first. Do not loosen a condition without review.

## Active rules

### 1. Cache Rule `ilkoku-agent-markdown-no-cache`

```
(http.host eq "ilkoku.com" and http.request.uri.path eq "/agent/home.md")
```

Cache eligibility: Bypass cache. No TTL override. The URL rewrite runs earlier, so this also covers rewritten requests. Last updated 2026-11-29 23:08:10 UTC.

### 2. Response Header Transform Rule `ilkoku-root-vary-accept`

```
(http.host eq "ilkoku.com" and raw.http.request.uri.path eq "/")
```

Operation: **Add static** header `Vary` with value `Accept`. Never **Set static**: that would drop the Next.js `Vary` tokens. Last updated 2026-11-29 23:08:11 UTC.

### 3. URL Rewrite Rule `ilkoku-root-explicit-markdown`

```
(http.host eq "ilkoku.com" and http.request.uri.path eq "/" and http.request.uri.query eq "" and http.request.method in {"GET" "HEAD"} and not http.request.headers.truncated and len(http.request.headers["accept"]) eq 1 and (lower(http.request.headers["accept"][0]) eq "text/markdown" or lower(http.request.headers["accept"][0]) contains "text/markdown," or ends_with(lower(http.request.headers["accept"][0]), "text/markdown")) and not has_key(http.request.headers, "cookie") and not has_key(http.request.headers, "authorization") and not has_key(http.request.headers, "rsc") and not has_key(http.request.headers, "next-router-state-tree") and not has_key(http.request.headers, "next-router-prefetch") and not has_key(http.request.headers, "next-router-segment-prefetch"))
```

Path: rewrite to static `/agent/home.md`. Query: preserve. No redirect. Last updated 2026-11-29 23:09:11 UTC.

#### Why an earlier draft expression was replaced

An earlier draft applied `[*]` to two different arrays (`headers["accept"]` and `headers.names`). The [Rules language values reference](https://developers.cloudflare.com/ruleset-engine/rules-language/values/) allows repeated `[*]` only on the same array. Its header-name comparisons were also case-sensitive, while only the keys of `http.request.headers` are [documented as lowercased](https://developers.cloudflare.com/ruleset-engine/rules-language/fields/reference/http.request.headers/).

## Behaviour on `/`

| Request | Response |
|---|---|
| anonymous GET or HEAD, no query, one `Accept` line containing a bare `text/markdown` media range | Markdown |
| `text/markdown` mixed with HTML or wildcard media ranges in one line | Markdown |
| a `q` parameter attached to `text/markdown` (including `q=0`, `q=0.5`, or `q=1`) | HTML (conservative; weighted Markdown preference is not parsed) |
| two `Accept` lines, `*/*` without Markdown, or ordinary browser values | HTML |
| `Cookie` or `Authorization` present | HTML |
| non-empty query string | HTML |
| any of `RSC`, `Next-Router-State-Tree`, `Next-Router-Prefetch`, `Next-Router-Segment-Prefetch` | never Markdown; the application answers (200, or 307 for RSC) |

Weighted preference for the Markdown media range is intentionally not parsed; a `q` parameter attached to `text/markdown` receives HTML. A single Accept line that includes a bare `text/markdown` member is supported, even when HTML or wildcard media types are also listed. This keeps the Free-plan rule conservative without needing a Worker.

Headers observed on 30 November 2026:

- Markdown: `Cache-Control: private, no-store, max-age=0`, `cf-cache-status: DYNAMIC`.
- HTML: `Cache-Control: s-maxage=30, stale-while-revalidate=31535970`, `cf-cache-status: DYNAMIC`.
- `Vary`: the Next.js tokens are preserved and `Accept` is present.

No Cache Rule makes `/` cacheable. Before adding one, test again that HTML and Markdown cannot be mixed.

## Proof

```
node scripts/agent-markdown-live-proof.mjs --self-test
node scripts/agent-markdown-live-proof.mjs
```

- `--self-test`: in-memory model of the rules, no network. Also verifies that the checks fail for seven broken variants (rules off, shared cache key, replaced `Vary`, naive `q` handling, missing cookie, authorization or RSC exclusion). It runs on pull requests that touch the proof.
- No flag: live site with the rules enabled. This is the normal live check, and the default mode of the manual workflow.
- `--baseline`: expects HTML for every Markdown request on `/`. Use it only when rule 3 has been deliberately disabled, for a test or to confirm a rollback. It fails while the rules are active.

The live modes send only GET and HEAD, stop on the first 403 or 429, and cover desktop and mobile home, `/giris`, `/kayit`, `/sifremi-unuttum`, the anonymous `/hesabim` redirect, cookie and authorization exclusion in several letter cases, RSC headers, quality values, HEAD, HTML > Markdown > HTML and Markdown > HTML > Markdown sequences, security headers and `/ilkgtm/healthy`.

Recorded results, enabled mode, 88 checks, 0 failed: 30 November 2026 at 00:48 UTC (GitHub Actions run 46331079732), 20:51 UTC and 23:17 UTC (one workstation).

## Verification

Done:

- [x] The three rules are enabled and their expressions match this document.
- [x] Live proof, enabled mode.

Not done:

- [ ] In a signed-in browser, open the homepage, navigate to the account pages and back, then sign out and sign in again. The live proof uses dummy cookie and authorization values only.
- [ ] In GA4 realtime, confirm that a page view arrives.
- [ ] Run the live proof from a second network.
- [ ] Start a Hostinger agent readiness scan; `agent_native_content.markdown_negotiation` must be `pass`.
- [ ] Truncated request headers (`http.request.headers.truncated`) have not been exercised.
- [ ] `POST` has not been exercised.

## Rollback

Roll back if normal requests stop returning HTML, RSC navigation breaks, Markdown is served from cache, sign-in or sign-up breaks, or 5xx responses appear. Disable rules, do not delete them. Do not purge the whole zone and do not touch other rules.

1. Disable rule 3 `ilkoku-root-explicit-markdown`.
2. Run the baseline check: `node scripts/agent-markdown-live-proof.mjs --baseline`, or the manual workflow with mode `baseline`.
3. If the problem persists, disable rule 2 `ilkoku-root-vary-accept`, then rule 1 `ilkoku-agent-markdown-no-cache`, and run the baseline check again.

To restore, enable rules 1 and 2, then rule 3, and run the live proof in enabled mode.

References: [URL rewrite](https://developers.cloudflare.com/rules/transform/url-rewrite/), [response headers](https://developers.cloudflare.com/rules/transform/response-header-modification/), [functions](https://developers.cloudflare.com/ruleset-engine/rules-language/functions/), [Cache Rules](https://developers.cloudflare.com/cache/how-to/cache-rules/), [Vary](https://developers.cloudflare.com/cache/concepts/vary/).
