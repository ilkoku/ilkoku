const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  "Content-Signal: search=yes, ai-train=no",
  "Sitemap: https://ilkoku.com/sitemap.xml",
  "",
].join("\n");

function response(includeBody = true) {
  return new Response(includeBody ? robotsTxt : null, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export const dynamic = "force-static";

export function GET() {
  return response();
}

export function HEAD() {
  return response(false);
}
