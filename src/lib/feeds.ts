import { createHash } from "node:crypto";

export const rssPath = "/eserler/rss.xml";
export const atomPath = "/recent-updates.atom";

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

/** XML etiketi; içerik ve nitelik değerleri kaçırılır. */
export function tag(name: string, content: string, attributes: Record<string, string> = {}) {
  const list = Object.entries(attributes).map(([key, value]) => ` ${key}="${escapeXml(value)}"`);
  return `<${name}${list.join("")}>${escapeXml(content)}</${name}>`;
}

export const escapeXml = (text: string) => text.replace(/[&<>"']/g, (character) => entities[character]);

/** Akış okuyucular içeriği değişmediyse yeniden indirmez. */
export function feedResponse(request: Request, xml: string, headers: Record<string, string>) {
  const etag = `"${createHash("sha256").update(xml).digest("base64url")}"`;
  const isUnchanged = request.headers.get("if-none-match") === etag;
  return new Response(isUnchanged ? null : xml, {
    status: isUnchanged ? 304 : 200,
    headers: {
      ...headers,
      "Cache-Control": "public, max-age=0, s-maxage=900, stale-while-revalidate=3600",
      ETag: etag,
    },
  });
}
