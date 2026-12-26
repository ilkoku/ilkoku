import type { ListedWork } from "@/lib/catalog";
import { escapeXml, feedResponse, rssPath, tag } from "@/lib/feeds";
import { absoluteUrl } from "@/lib/structured-data";
import { getAllWorks } from "@/server/catalog/listing";

const itemLimit = 50;

const rssDate = (date: string) => new Date(date).toUTCString();

function item({ slug, title, author, genre, description, publishedAt }: ListedWork) {
  const url = absoluteUrl(`/kitap/${slug}`);
  const summary = description?.replace(/\s+/g, " ").trim();
  return [
    "    <item>",
    `      ${tag("title", title)}`,
    `      ${tag("link", url)}`,
    `      ${tag("guid", url, { isPermaLink: "true" })}`,
    `      ${tag("dc:creator", author.name)}`,
    `      ${tag("category", genre)}`,
    `      ${tag("description", summary || `${title}, ${author.name} tarafından İlkOku'da yayımlanan bir eser.`)}`,
    `      ${tag("pubDate", rssDate(publishedAt))}`,
    "    </item>",
  ].join("\n");
}

/** Keşfe açık eserlerin RSS akışı. */
export async function GET(request: Request) {
  const works = (await getAllWorks()).slice(0, itemLimit);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    "  <channel>",
    "    <title>İlkOku — Keşfe Açık Eserler</title>",
    `    ${tag("link", absoluteUrl("/eserler"))}`,
    `    <atom:link href="${escapeXml(absoluteUrl(rssPath))}" rel="self" type="application/rss+xml" />`,
    "    <description>İlkOku’da yayımlanan keşfe açık Türkçe eser vitrinleri.</description>",
    "    <language>tr-TR</language>",
    ...works.slice(0, 1).map(({ updatedAt }) => `    ${tag("lastBuildDate", rssDate(updatedAt))}`),
    ...works.map(item),
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return feedResponse(request, xml, { "Content-Type": "application/rss+xml; charset=utf-8" });
}
