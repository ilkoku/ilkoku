# Homepage Markdown negotiation: Cloudflare Free, controlled rollout

Status: proposed, no rule is deployed. Do not mark requirement 6 complete until the live proof and a new Hostinger agent readiness scan both pass. No Worker, plan upgrade, application change or auth proxy change. `/agent/home.md` is a curated summary, not a full conversion of the homepage.

The application keeps returning HTML for every `Accept` value on `/`, so the existing browser contract in `tests/browser/mobile-smoke.spec.mjs` stays unchanged. Negotiation happens only at the Cloudflare edge.

## Preflight (state read on 2026-11-30)

- Free plan. No URL rewrite or response header transform rule exists. The three rules below use 2 of 10 Transform Rules and 1 Cache Rule.
- Existing rules: redirect `ilkoku-www-to-apex`, WAF `Block CMS Probe Paths`, configuration `ilkoku-email-protection-404-fix`, cache `dunya-60sn-deneme`, Worker route `ilkoku.com/ilkgtm/*`. None of their path conditions matches `/` or `/agent/home.md` on the apex host. Do not edit any of them. Re-read them before saving.

## Rules

Create all three disabled. Enable 1 and 2 first, then 3.

### 1. Cache Rule `ilkoku-agent-markdown-no-cache`

```
(http.host eq "ilkoku.com" and http.request.uri.path eq "/agent/home.md")
```

Cache eligibility: Bypass cache. No TTL override. The URL rewrite runs earlier, so this also covers rewritten requests.

### 2. Response Header Transform Rule `ilkoku-root-vary-accept`

```
(http.host eq "ilkoku.com" and raw.http.request.uri.path eq "/")
```

Operation: **Add static** header `Vary` with value `Accept`. Never **Set static**: that would drop the Next.js `Vary` tokens.

### 3. URL Rewrite Rule `ilkoku-root-explicit-markdown`

```
(http.host eq "ilkoku.com" and http.request.uri.path eq "/" and http.request.uri.query eq "" and http.request.method in {"GET" "HEAD"} and not http.request.headers.truncated and len(http.request.headers["accept"]) eq 1 and http.request.headers["accept"][0] eq "text/markdown" and not has_key(http.request.headers, "cookie") and not has_key(http.request.headers, "authorization") and not has_key(http.request.headers, "rsc") and not has_key(http.request.headers, "next-router-state-tree") and not has_key(http.request.headers, "next-router-prefetch") and not has_key(http.request.headers, "next-router-segment-prefetch"))
```

Path: rewrite to static `/agent/home.md`. Query: preserve. No redirect.

If the editor rejects the expression, leave the rule disabled. Do not loosen a condition without review.

#### Why the earlier expression was replaced

The previous draft applied `[*]` to two different arrays (`headers["accept"]` and `headers.names`). The [Rules language values reference](https://developers.cloudflare.com/ruleset-engine/rules-language/values/) allows repeated `[*]` only on the same array. Its header-name comparisons were also case-sensitive, while only the keys of `http.request.headers` are [documented as lowercased](https://developers.cloudflare.com/ruleset-engine/rules-language/fields/reference/http.request.headers/).

### Free plan check

| Element | Documented availability |
|---|---|
| `eq`, `in`, `and`, `not` | All plans. No `matches` (Business and above) is used. |
| `len`, `has_key` | No plan entitlement listed in the functions reference. |
| `http.request.headers`, `http.request.headers.truncated`, `raw.http.request.uri.path` | Standard request fields. |
| Transform Rules, Cache Rules | Free: 10 active Transform Rules. |

This is a documentation check. Cloudflare validates an expression only when the rule is saved, which has not been done.

### Accept behaviour

| Request `Accept` | Response |
|---|---|
| exactly `text/markdown`, one header line | Markdown |
| any `q` parameter, including `q=0` | HTML |
| mixed lists, two header lines, `*/*`, browser values, `Text/Markdown` | HTML |

Weighted preference is intentionally not implemented; it would need a Worker.

## Proof

```
node scripts/agent-markdown-live-proof.mjs --self-test
node scripts/agent-markdown-live-proof.mjs --baseline
node scripts/agent-markdown-live-proof.mjs
```

- `--self-test`: in-memory model of the rules, no network. Also verifies that the checks fail for seven broken variants (rules off, shared cache key, replaced `Vary`, naive `q` handling, missing cookie, authorization or RSC exclusion). It runs on pull requests that touch the proof.
- `--baseline`: live site with the rules disabled.
- No flag: live site with the rules enabled.

The live modes send only GET and HEAD, stop on the first 403 or 429, and cover desktop and mobile home, `/giris`, `/kayit`, `/sifremi-unuttum`, the anonymous `/hesabim` redirect, cookie and authorization exclusion in several letter cases, RSC headers, quality values, HEAD, HTML > Markdown > HTML and Markdown > HTML > Markdown sequences, security headers and `/ilkgtm/healthy`.

Manual checks after enabling rule 3:

1. In a signed-in browser, open the homepage, navigate to the account pages and back, then sign out and sign in again.
2. In GA4 realtime, confirm that a page view arrives.
3. Run the live proof from a second network.
4. Start a Hostinger agent readiness scan; `agent_native_content.markdown_negotiation` must be `pass`.

## Rollout and rollback

1. Run `--baseline`.
2. Create the three rules disabled.
3. Enable rules 1 and 2, run `--baseline` again.
4. Enable rule 3, run the live proof and the manual checks.

Rollback: disable rule 3 first, run `--baseline`, then disable rules 2 and 1 if the problem persists. Do not purge the whole zone and do not touch other rules.

Roll back if normal requests stop returning HTML, RSC navigation breaks, Markdown is served from cache, sign-in or sign-up breaks, or 5xx responses appear.

References: [URL rewrite](https://developers.cloudflare.com/rules/transform/url-rewrite/), [response headers](https://developers.cloudflare.com/rules/transform/response-header-modification/), [functions](https://developers.cloudflare.com/ruleset-engine/rules-language/functions/), [Cache Rules](https://developers.cloudflare.com/cache/how-to/cache-rules/), [Vary](https://developers.cloudflare.com/cache/concepts/vary/).
