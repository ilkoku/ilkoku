import { atomPath, escapeXml, feedResponse, tag } from "@/lib/feeds";
import { absoluteUrl } from "@/lib/structured-data";
import { getPublicPages } from "@/server/site/public-pages";

const entryLimit = 150;
const hubUrl = "https://pubsubhubbub.appspot.com/";

/** "/yazarlar-icin/kurgu/roman" → "yazarlar icin › kurgu › roman" */
const readablePath = (path: string) => path.slice(1).replaceAll("-", " ").replaceAll("/", " › ");

function entry({ path, updatedAt }: { path: string; updatedAt: Date }) {
  const url = absoluteUrl(path);
  const label = readablePath(path);
  return [
    "  <entry>",
    `    ${tag("id", url)}`,
    `    ${tag("title", `İlkOku güncellemesi — ${label}`)}`,
    `    <link href="${escapeXml(url)}" />`,
    `    ${tag("updated", updatedAt.toISOString())}`,
    `    <category term="${escapeXml(path.split("/")[1])}" />`,
    `    ${tag("summary", `İlkOku üzerindeki ${label} sayfası güncellendi.`)}`,
    "  </entry>",
  ].join("\n");
}

/** Son değişen sayfaların akışı; arama motorları yenilikleri buradan da izler. */
export async function GET(request: Request) {
  const pages = (await getPublicPages())
    .flatMap(({ path, updatedAt }) => (updatedAt ? [{ path, updatedAt: new Date(updatedAt) }] : []))
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime() || a.path.localeCompare(b.path, "tr"))
    .slice(0, entryLimit);

  const feedUrl = absoluteUrl(atomPath);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    "  <title>İlkOku — Son Arama Güncellemeleri</title>",
    `  ${tag("id", feedUrl)}`,
    `  <link rel="self" href="${escapeXml(feedUrl)}" type="application/atom+xml" />`,
    `  <link rel="hub" href="${hubUrl}" />`,
    // Kitap Endeksi ve sabit sayfalar tarih taşıdığı için liste boş kalmaz.
    `  ${tag("updated", pages[0].updatedAt.toISOString())}`,
    "  <author><name>İlkOku</name></author>",
    ...pages.map(entry),
    "</feed>",
    "",
  ].join("\n");

  return feedResponse(request, xml, {
    "Content-Type": "application/atom+xml; charset=utf-8",
    Link: `<${hubUrl}>; rel="hub", <${feedUrl}>; rel="self"`,
  });
}
