export const POWER_SEO_PUBLIC_ORIGIN = "https://ilkoku.com";

const ALLOWED_FETCH_ORIGINS = new Set([
  POWER_SEO_PUBLIC_ORIGIN,
  "https://www.ilkoku.com",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:3100",
  "http://127.0.0.1:3100",
]);

/**
 * Power-SEO reads public pages from the server. In CI, use the local Next.js
 * server rather than routing those reads through Cloudflare from a GitHub
 * runner. Production remains pinned to the canonical İlkOku origin unless
 * an explicitly allowed site origin is configured.
 */
export function getPowerSeoFetchOrigin() {
  const configured = process.env.POWER_SEO_FETCH_ORIGIN
    || process.env.SITE_URL
    || process.env.NEXT_PUBLIC_SITE_URL
    || POWER_SEO_PUBLIC_ORIGIN;

  try {
    const origin = new URL(configured).origin;
    return ALLOWED_FETCH_ORIGINS.has(origin) ? origin : POWER_SEO_PUBLIC_ORIGIN;
  } catch {
    return POWER_SEO_PUBLIC_ORIGIN;
  }
}
